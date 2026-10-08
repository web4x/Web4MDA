import { File } from '../../../../../DefaultFile/latest/src/ts/EAM/layer3/File.js';
import { Model } from '../layer3/Model.js';
import type { Init } from '../layer3/Model.js';
import { Interface } from './Interface.js';
import { Mof } from './Mof.js';
import type { Ior } from '../../../../../Ior/latest/src/ts/EAM/layer2/Ior.js';
import { RelationshipModel } from '../layer3/RelationshipModel.js';
import { Tree } from '../layer3/Tree.js';
import { ModelUnit } from '../layer3/ModelUnit.js';
import { Unit } from '../layer3/Unit.js';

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

  static override get namespace(): string {
    return 'Web4MDA';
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
    // TRACKING TIME (oopTester on 87a49ef): the model's references become a NON-WRITABLE own property, so an outside
    // holder of the model cannot reassign them (`m.references = …` throws); still enumerable (the JSON carries them) and
    // configurable only so init() — the ONE path — can re-track the same model. A deliberate defineProperty/Reflect
    // rewrite is a reflection bypass, OUTSIDE the threat model (oopPO ruling); copying the model is Tron's question.
    Object.defineProperty(this.model, 'references', {
      value: this.tracked(this.model.references ?? []),
      writable: false,
      enumerable: true,
      configurable: true,
    });
    this.initialized = true;
    return this;
  }

  /**
   * THE entry path of a unit's references (spec/ucp.md T5.4): kind `references` ONLY — any other kind is REFUSED (a
   * narrowed set refuses, never accepts-and-exposes); each entry is tracked as a FROZEN SNAPSHOT in a frozen list, so
   * the tracking data changes through init() alone — never through the view, never by an edit of an entry.
   */
  private tracked(entries: readonly Readonly<RelationshipModel>[]): readonly Readonly<RelationshipModel>[] {
    const refused = entries.filter((r) => r.kind !== 'references');
    if (refused.length > 0) throw new Error(`${this.constructor.name}: a unit's references are kind 'references' only — refused: ${refused.map((r) => `'${r.kind}'`).join(', ')}`);
    return Object.freeze(entries.map((r) => Object.freeze(Object.assign(new RelationshipModel(), r)))); // a COPY: the caller keeps no handle into the tracking data
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  /** A unit with a model: its identity is its model's. Empty until init(). */
  get uuid(): string {
    return this.model.uuid ?? '';
  }

  /**
   * This unit's OWN typed instance IOR (spec/ior.md rule 8) — DERIVED, never stored:
   * `ior:instance://<the open store's host:port>/<ns>.<Name>.<version>/<uuid>`. No open store or no profile → the named
   * error; an authority is never invented. Returns an `Ior` (rule 3: the string form only at the transport boundary),
   * reached through the Mof registry — Ior is a component built on UcpUnit, so a static import would be a cycle.
   */
  get ownIor(): Ior {
    const store = Mof.store;
    if (store === undefined) throw new Error('UcpUnit.ownIor: no store is open (rule 8)');
    const profile = store.profile;
    if (profile === undefined) throw new Error('UcpUnit.ownIor: the open store has no profile (rule 8)'); // two conditions, two named errors (rule 8 at 8972bfa5)
    const model = Mof.of(this.constructor).classModel;
    if (model === undefined) throw new Error(`UcpUnit.ownIor: ${this.constructor.name} has no ClassModel attached (rule 8)`);
    if (this.uuid === '') throw new Error(`UcpUnit.ownIor: ${this.constructor.name} has no uuid — not initialized (rule 8)`);
    const type = model.namespace === '' ? model.name : `${model.namespace}.${model.name}`;
    const parse = Reflect.get(Mof.loadedClass('Web4MDA.Ior') ?? {}, 'parse');
    if (typeof parse !== 'function') throw new Error('UcpUnit.ownIor: the Ior class is not loaded (rule 8)');
    return parse.call(Mof.loadedClass('Web4MDA.Ior'), `ior:instance://${profile.address}/${type}.${model.version}/${this.uuid}`);
  }

  /** How this unit is stored when another model references it (spec/model-json.md Storage form, Tron ruling C). */
  toReference(): unknown {
    const parts = Reflect.get(Mof.loadedClass('Web4MDA.Ior') ?? {}, 'parts'); // the IOR PARTS are declared by the Ior itself — never a list held here
    if (Array.isArray(parts) && parts.some((p) => this instanceof p)) return { class: Mof.key(String(Reflect.get(this.constructor, 'namespace') ?? ''), this.constructor.name), ...this.model.toJSON?.() }; // A2: an owned part, class-TAGGED JSON (Tron 2026-10-07: C)
    return this.ownIor.toString(); // B: a unit is stored BY REFERENCE as its own typed IOR, never by value
  }

  /** Reads ONE by-reference stored value back for an end declaring this class (spec/model-json.md Storage form, R3 s2). */
  static fromReference(stored: unknown, components: unknown): unknown {
    if (typeof stored === 'string') {
      const ior = Mof.loadedClass('Web4MDA.Ior');
      const parse = Reflect.get(ior ?? {}, 'parse');
      if (this === ior && typeof parse === 'function') return parse.call(ior, stored).withComponents(Array.isArray(components) ? components : []); // A1: a whole Ior, its tagged components beside it
      if (typeof parse === 'function') return parse.call(ior, stored); // B: a unit's own IOR, kept as a typed Ior — the exact unit only by await end.resolve() (rule 9; R4 ruling A: never a hollow instance, never a sync read)
      throw new Error(`UcpUnit.fromReference: the Ior class is not loaded — '${stored}' cannot be read back (rule 9)`);
    }
    const tag = stored !== null && typeof stored === 'object' ? Reflect.get(stored, 'class') : undefined;
    if (typeof tag !== 'string') return undefined; // not stored by reference: the by-value reader decides
    const exact = Mof.loadedClass(tag);
    if (!UcpUnit.isUnitClass(exact)) throw new Error(`UcpUnit.fromReference: '${tag}' is not a loaded unit class (spec/ior.md rule 9) - never guessed`);
    return new exact().init(Object.fromEntries(Object.entries(Object(stored)).filter(([k]) => k !== 'class'))); // A2: an owned IOR part comes back as the EXACT class its tag names
  }

  /** Is `c` a loaded class whose instances are units — the typed guard that makes `new` legal without dynamic construction. */
  static isUnitClass(c: unknown): c is new () => UcpUnit {
    return typeof c === 'function' && c.prototype instanceof UcpUnit;
  }

  /** Where this unit is referenced from (spec/ucp.md T5.4) — its model's tracked FROZEN SNAPSHOTS: read-only at every depth. */
  get references(): readonly Readonly<RelationshipModel>[] {
    return Object.freeze([...(this.model.references ?? [])]); // a non-live list of the frozen tracked entries
  }

  /** A leaf: no children, ever — ONE shared FROZEN empty array (spec/ucp.md T2), so a push into a leaf THROWS instead of vanishing. */
  get children(): readonly Tree[] {
    Object.freeze(UcpUnit.leafChildren);
    return UcpUnit.leafChildren;
  }

  get name(): string {
    const name = this.model instanceof ModelUnit ? this.model.name : '';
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
