import { File } from '../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer3/File.interface.js';
import { Model } from '../layer3/Model.class.js';
import type { Init } from '../layer3/Model.class.js';
import { Interface } from './Interface.class.js';
import { Mof } from './Mof.class.js';
import type { Ior } from '../../../../../Ior/latest/src/thinglish.ts/EAM/layer2/Ior.class.js';
import { RelationshipModel } from '../layer3/RelationshipModel.class.js';
import { Tree } from '../layer3/Tree.interface.js';
import { ModelUnit } from '../layer3/ModelUnit.class.js';
import { Unit } from '../layer3/Unit.interface.js';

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

  static override get typeParameters(): string[] {
    return ['M'];
  }

  static get mof(): Mof {
    return Mof.of(this);
  }

  static start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = ''): boolean {
    Mof.of(this);
    Mof.register(this);
    const main = argv[1];
    return main !== undefined && entry !== '' && new URL(main, 'file:///').href === entry;
  }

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

  private tracked(entries: readonly Readonly<RelationshipModel>[]): readonly Readonly<RelationshipModel>[] {
    const refused = entries.filter((r) => r.kind !== 'references');
    if (refused.length > 0) throw new Error(`${this.constructor.name}: a unit's references are kind 'references' only — refused: ${refused.map((r) => `'${r.kind}'`).join(', ')}`);
    return Object.freeze(entries.map((r) => Object.freeze(Object.assign(new RelationshipModel(), r)))); // a COPY: the caller keeps no handle into the tracking data
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  get uuid(): string {
    return this.model.uuid ?? '';
  }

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

  toReference(): unknown {
    const parts = Reflect.get(Mof.loadedClass('Web4MDA.Ior') ?? {}, 'parts'); // the IOR PARTS are declared by the Ior itself — never a list held here
    if (Array.isArray(parts) && parts.some((p) => this instanceof p)) return { class: Mof.key(String(Reflect.get(this.constructor, 'namespace') ?? ''), this.constructor.name), ...this.model.toJSON?.() }; // A2: an owned part, class-TAGGED JSON (Tron 2026-10-07: C)
    return this.ownIor.toString(); // B: a unit is stored BY REFERENCE as its own typed IOR, never by value
  }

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

  static isUnitClass(c: unknown): c is new () => UcpUnit {
    return typeof c === 'function' && c.prototype instanceof UcpUnit;
  }

  get references(): readonly Readonly<RelationshipModel>[] {
    return Object.freeze([...(this.model.references ?? [])]); // a non-live list of the frozen tracked entries
  }

  get children(): readonly Tree[] {
    Object.freeze(UcpUnit.leafChildren);
    return UcpUnit.leafChildren;
  }

  get name(): string {
    const name = this.model instanceof ModelUnit ? this.model.name : '';
    return name === '' ? this.constructor.name : name;
  }

  get breadcrumb(): UcpUnit[] {
    const above = this.parent instanceof UcpUnit ? this.parent.breadcrumb : [];
    return [...above, this];
  }

  get path(): string {
    return this.breadcrumb.map((f) => f.name).join('/');
  }

  get unit(): Partial<M> {
    return this.model;
  }

  protected defaults(): Init<M> {
    return {} as Init<M>;
  }

  protected abstract defaultModel(): M;

  private build(json: Init<M> | undefined): Partial<M> {
    return this.defaultModel().init(json ?? this.defaults()) as M;
  }
}
