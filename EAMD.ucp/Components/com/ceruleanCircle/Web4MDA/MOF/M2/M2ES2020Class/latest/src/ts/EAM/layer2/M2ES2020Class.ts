import { Model } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { AttributeModel } from '../../../../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { FieldModel } from '../../../../../../../../latest/src/ts/EAM/layer3/FieldModel.js';
import { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import type { M1Catalog } from '../../../../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import type { M1Layout } from '../../../../../../../M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { M1Class } from '../../../../../../../M1/M1Class/latest/src/ts/EAM/layer2/M1Class.js';
import { Mof } from '../../../../../../../../latest/src/ts/EAM/layer2/Mof.js';
import { MethodModel } from '../../../../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/ts/EAM/layer2/M3Class.js';
import { M2AbstractCollection } from '../../../../../../M2AbstractCollection/latest/src/ts/EAM/layer2/M2AbstractCollection.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/ts/EAM/layer2/M2AbstractRelationship.js';
import { M2ES2020Attribute } from '../../../../../../M2ES2020Attribute/latest/src/ts/EAM/layer2/M2ES2020Attribute.js';
import { M2AbstractDependency } from '../../../../../../M2AbstractDependency/latest/src/ts/EAM/layer2/M2AbstractDependency.js';
import { M2AbstractState } from '../../../../../../M2AbstractState/latest/src/ts/EAM/layer2/M2AbstractState.js';

/**
 * M2 — the ES2020 class concept: a metaclass whose instances are M1 classes rendered as
 * plain ECMAScript (no types, no visibility keywords, no `abstract`).
 * An instance of M3Class.
 */
export class M2ES2020Class extends UcpComponent<ClassModel> {
  private layout: M1Layout | undefined = undefined;
  private catalog: M1Catalog | undefined = undefined;
  private reflectedOwners: Record<string, string> | undefined = undefined;
  private referenceEnds: Map<string, Record<string, string>> | undefined = undefined;
  private referenceHeirs: Set<string> | undefined = undefined;
  private dependencyImports: Map<string, ImportModel[]> | undefined = undefined;
  private partEnds: Map<string, Record<string, string>> | undefined = undefined;
  private partHeirs: Set<string> | undefined = undefined;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2ES2020Class';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ClassModel] };
  }

  get language(): string {
    return this.model.language ?? '';
  }

  /** The file extension of M1 classes in this language. */
  get extension(): string {
    return 'js';
  }

  /** The extension of ONE class's file; the language's extension unless a dialect distinguishes kinds. */
  extensionOf(_c: ClassModel): string {
    return this.extension;
  }

  /** The directory the language generates into (`<Owner>/latest/src/<directory>/`, in its component); the extension unless a dialect says otherwise. */
  get directory(): string {
    return this.extension;
  }

  /** Renders INTO a layout (spec/eamd-ucp.md rule 8): import specifiers then walk the layout's Folders. */
  within(layout: M1Layout): this {
    this.layout = layout;
    return this;
  }

  /** The catalog whose reference ends this language renders (I6.5, AC12): resolved LAZILY, once, on the first class rendered. */
  resolving(catalog: M1Catalog): this {
    this.catalog = catalog;
    this.referenceEnds = undefined;
    this.referenceHeirs = undefined;
    this.dependencyImports = undefined;
    this.partEnds = undefined;
    this.partHeirs = undefined;
    return this;
  }

  /** The file an import of `i` points at, in this language's naming — the runtime module of the declaring class. */
  importFileOf(i: ImportModel): string {
    return `${i.declaredBy}.js`;
  }

  /**
   * The import specifier of `i` from class `c`: DERIVED, never stored (rule 8). Inside a layout it is the relative
   * walk between the two classes' Folders; without one it is the sibling form of the flat `src/`.
   */
  specifier(c: ClassModel, i: ImportModel): string {
    const file = this.importFileOf(i);
    return this.layout === undefined ? `./${file}` : this.layout.specifier(c.name, i.declaredBy, this.directory, file);
  }

  /** Whether this language renders an attribute's ordered default chain (its fallbacks); only OOSH does (I6.2). */
  get rendersDefaultChains(): boolean {
    return false;
  }

  /** Whether this language renders a model's `static get referenceEnds()` (Spec 7 AC12); the JS family does, `.thing` does not (I6.5b). */
  get rendersReferenceEnds(): boolean {
    return true;
  }

  /** Creates an M1 class (an instance of this metaclass) from its model. */
  create(classModel: ClassModel): M1Class {
    const chained = classModel.attributes.filter((a) => a.fallbacks.length > 0).map((a) => a.name);
    if (!this.rendersDefaultChains && chained.length > 0) throw new Error(`${this.directory}: ${classModel.name} has attributes with a default chain (${chained.join(', ')}) this language cannot render - refused, never dropped (I6.2)`);
    const named = this.ends(classModel).filter((r) => r.kind === 'contains').map((r) => r.name);
    if (this.rendersReferenceEnds && this.catalog === undefined && !classModel.isInterface && !classModel.isAbstract && named.length > 0) throw new Error(`${this.directory}: ${classModel.name} has reference ends (${named.join(', ')}) and was not given the catalog - its static get referenceEnds() is resolved by the catalog at generation time; refused, never silently omitted (spec/model-json.md AC12)`);
    const imports = this.importsOf(classModel);
    const derived = this.rendersReferenceEnds ? Object.values(this.endsOf(classModel.name)).filter((n) => /^[A-Za-z_]\w*$/.test(n) && !imports.some((i) => i.name === n)) : [];
    const m1 = new ClassModel().init({
      ...classModel.toJSON(),
      imports: [
        ...imports,
        ...derived.map((n) =>
          new ImportModel().init({
            name: n,
            declaredBy: n,
          }),
        ),
      ],
      level: 'M1',
      language: this.language,
    });
    return new M1Class().init(m1, this);
  }

  /**
   * The imports a class is rendered with (U1 S2, plan 2026-10-13 ruling 2): DERIVED from its STORED dependency
   * relationships (M2AbstractDependency, one pass over the catalog, cached like the reference ends) — never the authored
   * list. A model the catalog does not hold (hand-made, or a parsed OOSH script) carries its own import facts.
   */
  private importsOf(classModel: ClassModel): ImportModel[] {
    if (this.catalog === undefined) return classModel.imports; // no catalog handed: a hand-made model carries its own import facts
    if (this.dependencyImports === undefined) this.dependencyImports = new M2AbstractDependency().init().over(this.catalog).derivedImportsOfAll(); // ONE pass, cached like the reference ends
    return this.dependencyImports.get(classModel.name) ?? classModel.imports; // a unit the catalog does not hold (a parsed OOSH script) carries its own
  }

  /** Creates the classes that currently exist at M1 in this repository. */
  createExisting(catalog: M1Catalog): M1Class[] {
    this.resolving(catalog);
    return catalog.classes().map((c) => this.create(c));
  }

  /**
   * Files derived from an M1 class beyond its source (e.g. an SVG rendering), written under `root`.
   * Plain code languages derive nothing.
   */
  async derived(_m1: M1Class, _layout: M1Layout): Promise<string[]> {
    return [];
  }

  /** Renders an M1 class model as source in this metaclass's language. */
  sourceOf(c: ClassModel): string {
    const lines = this.importLines(c);
    if (lines.length > 0) lines.push('');
    lines.push(...this.typeAliasLines(c));
    lines.push(this.classHeader(c));
    lines.push(...this.fieldLines(c));
    lines.push(...this.constructorLines(c));
    if (c.isInterface) for (const r of this.fieldEnds(c)) lines.push(...this.relationshipMemberLines(this.end(r), c));
    for (const m of c.methods.filter((m) => this.renders(m))) {
      lines.push('');
      lines.push(...this.methodLines(m, c));
    }
    lines.push('}');
    if (c.isEntry) {
      lines.push('');
      lines.push(`${c.name}.start();`);
    }
    return lines.join('\n') + '\n';
  }

  protected override defaults(): Init<ClassModel> {
    return {
      name: 'M2ES2020Class',
      level: 'M2',
      language: 'ES2020',
      namespace: '',
    };
  }

  protected importLines(c: ClassModel): string[] {
    return c.imports.filter((i) => !i.isTypeOnly).map((i) => this.importLine(i, c));
  }

  /** `import { X } from '<specifier>';` — the specifier is derived (rule 8); a dialect only renames the file. */
  importLine(i: ImportModel, c: ClassModel): string {
    return `import { ${i.name} } from '${this.specifier(c, i)}';`;
  }

  /** The containment ENDS of a class — the relationships that are members (parent, children); hierarchy relationships are not. */
  protected ends(c: ClassModel): RelationshipModel[] {
    return c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy' || r.kind === 'part' || r.kind === 'derived') && r.name !== '');
  }

  /** The ends rendered as MEMBERS: an end the class implements through its OWN accessor (a leaf's `get children()`) is that accessor. */
  protected fieldEnds(c: ClassModel): RelationshipModel[] {
    return this.ends(c).filter((r) => !c.methods.some((m) => m.name === r.name));
  }

  /** A class's own fields in DECLARED order (oopPO rulings A1 + 1): the attributes, each end and each STATE placed at its `position` (-1 = after them). */
  protected fieldLines(c: ClassModel): string[] {
    const fields = c.attributes.map((a) => [this.attributeLine(a)]);
    if (c.isInterface) return fields.flat();
    const placed = [...this.fieldEnds(c).map((r) => ({ position: r.position, lines: this.relationshipFieldLines(this.end(r)) })), ...this.states(c).map((s) => ({ position: s.position, lines: [this.attributeLine(s.state)] }))];
    for (const p of placed.filter((x) => x.position >= 0).sort((x, y) => x.position - y.position)) fields.splice(p.position, 0, p.lines);
    for (const p of placed.filter((x) => x.position < 0)) fields.push(p.lines);
    return fields.flat();
  }

  /** Whether this target's output EXECUTES (an execution gate runs it): then it carries STATE; a model view drops it (oopPO ruling 3). */
  get isExecutable(): boolean {
    return true;
  }

  /** The states this target emits, each reached through M2AbstractState; none for a model view. DERIVED from isExecutable, never a list (ruling 3). */
  protected states(c: ClassModel): M2AbstractState[] {
    return this.isExecutable ? c.states.map((s) => new M2AbstractState().init(s)) : [];
  }

  /** The M2 relationship end an M1 relationship is an instance of: a collection when it is to many. */
  protected end(r: RelationshipModel): M2AbstractRelationship {
    return r.multiplicity.endsWith('n') ? new M2AbstractCollection().init(r) : new M2AbstractRelationship().init(r);
  }

  /** A relationship end in a CLASS: a field beside the attributes (`parent = null;`, `children = [];`). */
  protected relationshipFieldLines(end: M2AbstractRelationship): string[] {
    return [`  ${end.name} = ${end.initializer !== '' ? end.initializer : end.isMany ? '[]' : 'null'};`];
  }

  /** A relationship end in an INTERFACE: abstract — nothing survives the build, so ES2020 renders nothing. */
  protected relationshipMemberLines(_end: M2AbstractRelationship, _c: ClassModel): string[] {
    return [];
  }

  /** ES2020 has no types: a class's type aliases are erased, nothing is rendered. The TypeScript family overrides this. */
  protected typeAliasLines(_c: ClassModel): string[] {
    return [];
  }

  /** ES2020 has no abstract members: they do not survive the build, so they are not rendered. */
  protected renders(m: MethodModel): boolean {
    return !m.isAbstract;
  }

  /**
   * `static get implements() { return [A, B]; }` — Thinglish convention 3, rendered by the whole JS family.
   * DECLARATIVE (Tron, model-json R4): a class returns ONLY what it adds and never inspects its super; the
   * framework (`Mof.of`) walks the chain and unions. `override` when a superclass declares too (TypeScript only).
   */
  protected implementsLines(c: ClassModel): string[] {
    if (c.interfaces.length === 0) return [];
    const own = c.interfaces.map((i) => this.bare(i)).join(', ');
    return ['', `  static ${this.overrideKeyword(c)}get implements()${this.implementsReturnType()} {`, `    return [${own}];`, '  }'];
  }

  /** ES2020 has no `override`; TypeScript renders it when the getter overrides an inherited one. */
  /** Every class's OWN static namespace getter (spec/ior.md rule 9, option A): the registry keys <namespace>.<Name> at module load. */
  protected namespaceLines(c: ClassModel): string[] {
    return ['', `  static ${this.overrideKeyword(c)}get namespace()${this.namespaceReturnType()} {`, `    return '${c.namespace}';`, '  }'];
  }

  /**
   * Every class's OWN static component getter (S4b carrier): the OWNER component's qualified key, DERIVED by the
   * catalog (`M1Catalog.owners()`, oopPO P5 Q2=A — there is no authored copy) — a NAME, never a path. Resolved like the
   * reference ends (`resolving`) or, none handed, through the Mof registry (`owners`); a class the catalog does not own (a diagram model) gets no getter.
   */
  protected componentLines(c: ClassModel): string[] {
    const component = this.owners()[c.name] ?? '';
    if (component === '') return [];
    return ['', `  static ${this.overrideKeyword(c)}get component()${this.namespaceReturnType()} {`, `    return '${component}';`, '  }'];
  }

  /**
   * The derived owner keys (oopPO P5 ruling A — a class's component is part of its MOF reflection of itself): the handed
   * catalog's, else the ONE M1Catalog reached through the Mof registry (its static derivedOwners(), memoised; no static import — a cycle); none loaded,
   * or its sources not loaded, REFUSES BY NAME — never rendered without the line.
   */
  protected owners(): Record<string, string> {
    if (this.catalog !== undefined) return this.catalog.owners();
    if (this.reflectedOwners !== undefined) return this.reflectedOwners;
    const catalog = Mof.loadedClassNamed('M1Catalog');
    if (catalog === undefined) throw new Error(`${this.directory}: no M1Catalog is loaded — every class's static get component() is its MOF reflection, DERIVED by the catalog (oopPO P5 ruling A); refused, never rendered without the line`);
    const derived = Reflect.get(catalog, 'derivedOwners');
    try {
      const owners = Object(derived.call(catalog));
      this.reflectedOwners = owners;
      return owners;
    } catch (e) {
      throw new Error(`${this.directory}: the loaded M1Catalog answers no owner keys (${String(e)}) — static get component() is DERIVED by the catalog (oopPO P5 ruling A); refused, never rendered without the line`);
    }
  }

  protected namespaceReturnType(): string {
    return '';
  }

  protected overrideKeyword(_c: ClassModel): string {
    return '';
  }

  protected implementsReturnType(): string {
    return '';
  }

  protected classHeader(c: ClassModel): string {
    return `export class ${c.name}${c.superclass === '' ? '' : ` extends ${this.bare(c.superclass)}`} {`;
  }

  /** `Container<Unit>` → `Container`: a template binding has no runtime form here; Thinglish declares it (typeArguments). */
  protected bare(type: string): string {
    return type.replace(/<.*>$/, '');
  }

  /**
   * Thinglish convention 5, rendered by the whole JS family: a template declares `static get typeParameters()`,
   * a class that binds one declares `static get typeArguments()` — DECLARATIVE: only its own bindings; the
   * framework merges the chain (a later binding of the same template wins).
   */
  protected templateLines(c: ClassModel): string[] {
    const lines = [];
    if (c.typeParameters.length > 0 && !c.methods.some((m) => m.name === 'typeParameters')) {
      // a class that declares its OWN typeParameters getter (an override the superclass spelling cannot reveal) is not synthesized
      const bare = c.typeParameters.map((t) => t.split(' ')[0] ?? t); // `M extends Model = Model` → `M`
      const genericSuper = c.superclass.includes('<'); // only a generic superclass declares typeParameters already
      lines.push('', `  static ${genericSuper ? this.overrideKeyword(c) : ''}get typeParameters()${this.typeParametersReturnType()} {`, `    return [${bare.map((t) => `'${t}'`).join(', ')}];`, '  }');
    }
    const names = c.typeParameters.map((t) => t.split(' ')[0] ?? t);
    const bindings = Object.entries(c.typeArguments).filter(([, args]) => !args.every((a) => names.includes(a))); // a FORWARD (`extends UcpUnit<M>`) is not a value binding
    if (bindings.length > 0) {
      const record = bindings.map(([template, args]) => `${template}: [${args.join(', ')}]`).join(', ');
      lines.push('', `  static ${this.overrideKeyword(c)}get typeArguments()${this.typeArgumentsReturnType()} {`, `    return { ${record} };`, '  }');
    }
    return lines;
  }

  protected typeParametersReturnType(): string {
    return '';
  }

  protected typeArgumentsReturnType(): string {
    return '';
  }

  /**
   * Spec 7 AC12 (I6.5; rulings a64bf146 + 75c82049), rendered by the whole JS family: `static get referenceEnds()` — how
   * this MODEL's reference ends rehydrate, RESOLVED at generation time by the catalog (`createExisting` → `M1Catalog.referenceEnds`)
   * and rendered into the class, so `Model.init` reads it and `Model` never imports the catalog. DECLARATIVE (R4): only this
   * class's OWN ends (`Model.init` walks the chain). A class name → rebuild as it; a sentence → `init` refuses BY NAME.
   */
  protected referencesLines(c: ClassModel): string[] {
    const ends = Object.entries(this.endsOf(c.name));
    if (ends.length === 0) return [];
    const record = ends.map(([end, to]) => `${end}: ${/^[A-Za-z_]\w*$/.test(to) ? to : `'${to}'`}`).join(', ');
    return ['', `  static ${this.inheritsReferences(c.name) ? this.overrideKeyword(c) : ''}get referenceEnds()${this.referencesReturnType()} {`, `    return { ${record} };`, '  }'];
  }

  protected referencesReturnType(): string {
    return '';
  }

  /** The reference ends of the class `name` per the catalog (`M1Catalog.referenceEnds`, one pass, cached); none without a catalog. */
  private endsOf(name: string): Record<string, string> {
    if (this.referenceEnds === undefined) this.referenceEnds = this.catalog === undefined ? new Map() : this.catalog.referenceEnds();
    return this.referenceEnds.get(name) ?? {};
  }

  /** Does the model `name` inherit a reference-ends declaration (`M1Catalog.referenceHeirs`, cached) — so its getter overrides? */
  private inheritsReferences(name: string): boolean {
    if (this.referenceHeirs === undefined) this.referenceHeirs = this.catalog === undefined ? new Set() : this.catalog.referenceHeirs();
    return this.referenceHeirs.has(name);
  }

  /**
   * S2 (plan 2026-10-10): `static get partEnds()` — this MODEL's part members (spec/model-json.md rule C), RESOLVED at
   * generation time by the catalog (`M1Catalog.partEnds`) like `referenceEnds`: member → the part class NAME.
   */
  protected partsLines(c: ClassModel): string[] {
    const parts = Object.entries(this.partsOf(c.name));
    if (parts.length === 0) return [];
    const record = parts.map(([end, part]) => `${end}: '${part}'`).join(', ');
    return ['', `  static ${this.inheritsParts(c.name) ? this.overrideKeyword(c) : ''}get partEnds()${this.partsReturnType()} {`, `    return { ${record} };`, '  }'];
  }

  /** Ruling 3 (ii, oopPO 2026-10-14): `static get derivedEnds()` — this MODEL's DERIVED ends (kind `derived`), which Model.toJSON omits: a derived end is never stored. */
  protected derivedLines(c: ClassModel): string[] {
    const derived = c.relationships.filter((r) => r.kind === 'derived' && r.name !== '');
    if (derived.length === 0) return [];
    const record = derived.map((r) => `${r.name}: '${r.target.replace(/<.*>$/, '')}'`).join(', ');
    return ['', `  static get derivedEnds()${this.partsReturnType()} {`, `    return { ${record} };`, '  }'];
  }

  protected partsReturnType(): string {
    return '';
  }

  /** The part ends of the class `name` per the catalog (`M1Catalog.partEnds`, one pass, cached); none without a catalog. */
  private partsOf(name: string): Record<string, string> {
    if (this.partEnds === undefined) this.partEnds = this.catalog === undefined ? new Map() : this.catalog.partEnds();
    return this.partEnds.get(name) ?? {};
  }

  /** Does the model `name` inherit a part-ends declaration (`M1Catalog.partHeirs`, cached) — so its getter overrides? */
  private inheritsParts(name: string): boolean {
    if (this.partHeirs === undefined) this.partHeirs = this.catalog === undefined ? new Set() : this.catalog.partHeirs();
    return this.partHeirs.has(name);
  }

  protected attributeLine(a: FieldModel): string {
    return `  ${new M2ES2020Attribute().init(a).toSource()}`;
  }

  protected constructorLines(c: ClassModel): string[] {
    const ctor = c.superclass === '' ? ['  constructor() {}'] : ['  constructor() {', '    super();', '  }'];
    return [...ctor, ...this.namespaceLines(c), ...this.componentLines(c), ...this.implementsLines(c), ...this.templateLines(c), ...this.referencesLines(c), ...this.partsLines(c), ...this.derivedLines(c)];
  }

  protected methodLines(m: MethodModel, _c: ClassModel): string[] {
    const prefix = `${this.visibilityText(m)}${m.isStatic ? 'static ' : ''}${this.overrideText(m)}${m.isAsync ? 'async ' : ''}${m.isGetter ? 'get ' : ''}`;
    const params = m.parameters.map((p) => this.parameterText(p)).join(', ');
    return [`  ${prefix}${m.name}${this.methodTypeParametersText(m)}(${params})${this.returnTypeText(m)} {`, ...m.body.map((l) => `    ${this.bodyLine(l)}`), '  }'];
  }

  /** A body line in this language: ES2020 has no type assertions — `expr as Type` is `expr` (TypeScript keeps the line). */
  protected bodyLine(line: string): string {
    return line.replace(/ as [A-Za-z_][\w<>[\]|, .]*?(?=[;),]|$)/g, '');
  }

  protected parameterText(p: ParameterModel): string {
    return `${p.isRest ? '...' : ''}${p.name}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;
  }

  protected returnTypeText(_m: MethodModel): string {
    return '';
  }

  /** ES2020 has no visibility keywords; a language that has them overrides this. */
  protected visibilityText(_m: MethodModel): string {
    return '';
  }

  /** ES2020 has no `override`; a language that has it overrides this. */
  protected overrideText(_m: MethodModel): string {
    return '';
  }

  /** `name(params): ret` — the signature a method shows in a declaration. */
  protected signature(m: MethodModel): string {
    const params = m.parameters.map((p) => this.parameterText(p)).join(', ');
    return `${m.isGetter ? 'get ' : ''}${m.name}${this.methodTypeParametersText(m)}(${params})${this.returnTypeText(m)}`;
  }

  /** A generic method's type parameters (`<M extends Model>`): type-only, so ES2020 renders nothing — no runtime getter. */
  protected methodTypeParametersText(_m: MethodModel): string {
    return '';
  }
}

M2ES2020Class.start();
