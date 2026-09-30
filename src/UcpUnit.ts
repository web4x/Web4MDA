import { File } from './File.js';
import { Model } from './Model.js';
import type { Init } from './Model.js';
import { Interface } from './Interface.js';
import { Mof } from './Mof.js';
import type { RelationshipModel } from './RelationshipModel.js';
import { Tree } from './Tree.js';
import { TypedModel } from './TypedModel.js';
import { Unit } from './Unit.js';

/**
 * UcpUnit — the U of UCP as a base class: a thing that HAS a model and is therefore a Unit (its uuid is its
 * model's). Owns the radical-oop §3 machinery ONCE for every class with a model: `model` is `{}` until `init()`
 * (typed `Partial<M>` — a model with nothing yet), `init()` returns this, `isInitialized`.
 *
 * spec/model-json.md (Tron): the framework carries the boilerplate. `init(json)` takes the plain JSON of the
 * model (typed `Init<M>`), asks the MOF model of this class (`Mof.of`, initialized after the class code loaded)
 * for the correct model class — the chain's `UcpUnit`/`UcpComponent` binding — builds it, inits it, assigns it.
 * A subclass declares `extends UcpComponent<XModel>` + `typeArguments { UcpComponent: [XModel] }` and nothing else.
 *
 * spec/ucp.md (Tron, 2026-09-30: "a file is not a unit. So it is UcpUnit extends File"): a UcpUnit is a FILE that is
 * also a Unit — a tree LEAF with a `parent` (0..1) and a derived `path`; its `children` are always empty, by value.
 */
export abstract class UcpUnit<M extends Model = Model> extends File implements Unit {
  protected model: Partial<M> = {};
  private initialized = false;
  private static readonly leafChildren: Tree[] = [];
  parent: Tree | undefined = undefined;

  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [Unit];
  }

  /** The template: `M` — the class of this unit's model. */
  static override get typeParameters(): string[] {
    return ['M'];
  }

  /** The MOF model of this class — initialized by the framework after the class code loaded (R5). */
  static get mof(): Mof {
    return Mof.of(this);
  }

  /**
   * The process constructor of a class (radical-oop §4): initializes the MOF model of this class once its code is
   * loaded (R5), REGISTERS the class so its `ClassModel` can reach it (bootstrap.md rule 7), and answers whether
   * this class's module is the entry point — a script class overrides, delegates
   * here first, and runs its work only when the answer is true. Every class file ends with `X.start();`.
   */
  static start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = ''): boolean {
    Mof.of(this);
    Mof.register(this);
    const main = argv[1];
    return main !== undefined && entry !== '' && new URL(main, 'file:///').href === entry;
  }

  /**
   * The plain JSON, or a ready model; nothing → this class's `defaults()`. The model class comes from the MOF,
   * never from the caller. A class that declares no model keeps the empty model `{}` when given nothing.
   */
  init(json?: Init<M> | M): this {
    if (json instanceof Model) this.model = json;
    else this.model = this.build(json);
    this.initialized = true;
    return this;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  /** A unit with a model: its identity is its model's. Empty until init(). */
  get uuid(): string {
    return this.model.uuid ?? '';
  }

  /** Where this unit is referenced from (spec/ucp.md T5.4) — TRACKED in its model, exposed as a frozen read-only view. */
  get references(): readonly RelationshipModel[] {
    return Object.freeze([...(this.model.references ?? [])]);
  }

  /** A leaf: no children, ever — ONE shared FROZEN empty array (spec/ucp.md T2), so a push into a leaf THROWS instead of vanishing. */
  get children(): readonly Tree[] {
    Object.freeze(UcpUnit.leafChildren);
    return UcpUnit.leafChildren;
  }

  get name(): string {
    const name = this.model instanceof TypedModel ? this.model.name : '';
    return name === '' ? this.constructor.name : name;
  }

  /** Root → self: every unit above this one and this one, found by walking `parent` — never stored (spec/eamd-ucp.md rule 1). */
  get breadcrumb(): UcpUnit[] {
    const above = this.parent instanceof UcpUnit ? this.parent.breadcrumb : [];
    return [...above, this];
  }

  /** Where this unit is: its breadcrumb's names joined by `/` — derived, so re-parenting moves every descendant. */
  get path(): string {
    return this.breadcrumb.map((f) => f.name).join('/');
  }

  /** The unit as data: the model, read-only — what an object diagram or a store sees of this thing. */
  get unit(): Partial<M> {
    return this.model;
  }

  /** What `init()` fills in when called without a JSON: the class's own pre-filled values, if any. */
  protected defaults(): Init<M> {
    return {} as Init<M>;
  }

  /**
   * The model this unit is born with (spec/ucp.md U: a unit HAS a uuid — its model's). ABSTRACT, so a concrete UcpUnit
   * without a model does not compile: a unit without a uuid is UNREPRESENTABLE (oopPO ruling on oopTester's finding).
   */
  protected abstract defaultModel(): M;

  /** The framework's boilerplate: this unit's model, initialized with the JSON (or the defaults). */
  private build(json: Init<M> | undefined): Partial<M> {
    return this.defaultModel().init(json ?? this.defaults()) as M;
  }
}
