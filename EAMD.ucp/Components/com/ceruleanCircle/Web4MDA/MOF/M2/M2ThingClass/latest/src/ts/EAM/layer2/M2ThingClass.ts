import { AttributeModel } from '../../../../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { FieldModel } from '../../../../../../../../latest/src/ts/EAM/layer3/FieldModel.js';
import { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import type { M1Catalog } from '../../../../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Class } from '../../../../../../../M1/M1Class/latest/src/ts/EAM/layer2/M1Class.js';
import type { M1Layout } from '../../../../../../../M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { MethodModel } from '../../../../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/ts/EAM/layer2/M3Class.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';

/**
 * M2 — the class serialized in PURE THINGLISH (spec/thinglish.md, src/thinglish): one `.class.thing` / `.interface.thing`
 * per M1 class, in the grammar of record — `unit = namespace , { dependency } , ( class | interface )`. Rendered from the
 * MODEL, never parsed from source. Every keyword is a grammar keyword (G1), bodies are TypeScript verbatim (G2), params are
 * TypeScript-shaped (G3), relationship ends carry their kind and `redefines` (G4); the held facts (G5) are NOT rendered —
 * `held(c)` names them. An instance of M3Class.
 */
export class M2ThingClass extends M2ES2020Class {
  private home: M1Layout | undefined = undefined;
  private declared: Map<string, ClassModel> = new Map();
  private trails: Map<string, string[]> = new Map();
  private models: Set<string> = new Set();

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2ThingClass';
  }

  override get extension(): string {
    return 'class.thing';
  }

  /** A MODEL VIEW (no execution gate runs it): it shows the model and does not carry STATE (oopPO ruling 3). */
  override get isExecutable(): boolean {
    return false;
  }

  override extensionOf(c: ClassModel): string {
    return this.isInterfaceLike(c) ? 'interface.thing' : 'class.thing';
  }

  override get directory(): string {
    return 'thinglish';
  }

  /** `.thing` renders no `static get referenceEnds()`: no catalog refusal and no derived import, which would be an unused dependency (TH5, I6.5b). */
  override get rendersReferenceEnds(): boolean {
    return false;
  }

  /** Keeps the layout: qualified names are DERIVED from its folders (no package root is stored anywhere). */
  override within(layout: M1Layout): this {
    this.home = layout;
    this.trails = new Map(); // a new layout invalidates every remembered trail
    return super.within(layout);
  }

  /**
   * Indexes the catalog by class name (and the ONE placed unit): a dependency's namespace is its declaring class's model
   * fact. Without a layout, the qualified names are derived from the repository's OWN home layout (the tree generate()
   * writes) — never a guessed root.
   */
  override createExisting(catalog: M1Catalog): M1Class[] {
    this.resolving(catalog);
    if (this.home === undefined) this.within(catalog.homeLayout(''));
    const classes = catalog.classes();
    this.declared = new Map();
    for (const k of [...classes, catalog.placedModel()]) this.declared.set(k.name, k);
    this.models = new Set(classes.filter((c) => c.name === 'Model' || this.descends(c, 'Model')).map((c) => c.name));
    return classes.map((c) => this.create(c));
  }



  /** Every class, model and interface is its own unit (plan 4907913: no inlining, no renamed ItemView file). */
  override sourceOf(c: ClassModel): string {
    return this.unitOf(c);
  }

  /**
   * One unit: namespace, dependencies, header, then the members in Tron's order (plan 4907913), one per line — attributes,
   * relationships, collections, properties, methods: data members above, properties next to the other methods.
   */
  protected unitOf(c: ClassModel): string {
    const imports = this.dependenciesOf(c);
    const lines = [`namespace ${this.namespaceOf(c)}`];
    if (imports.length > 0) lines.push('');
    for (const i of imports) lines.push(`dependency ${this.dependencyOf(c, i)}`);
    lines.push('', this.headerOf(c));
    const ends = this.ends(c);
    const groups = [
      c.attributes.map((a) => [this.attributeLine(a)]),
      ends.filter((r) => !this.end(r).isMany).map((r) => [this.endLine(r)]),
      ends.filter((r) => this.end(r).isMany).map((r) => [this.endLine(r)]),
      c.methods.filter((m) => m.isGetter).map((m) => this.methodLines(m, c)),
      c.methods.filter((m) => !m.isGetter).map((m) => this.methodLines(m, c)),
    ];
    let previous = 0; // a multi-line member (a block) is set apart by a blank line
    for (const group of groups) {
      for (const member of group) {
        if (previous > 1 || member.length > 1) lines.push('');
        lines.push(...member);
        previous = member.length;
      }
    }
    lines.push('}');
    return lines.join('\n') + '\n';
  }

  /** The dependencies a unit shows: its own, minus itself, minus the TS/JS `Interface` marker of an interface (ruling 2). */
  protected dependenciesOf(c: ClassModel): ImportModel[] {
    const own = c.imports.filter((i) => i.declaredBy !== c.name);
    const shown = this.isInterfaceLike(c) ? own.filter((i) => i.declaredBy !== 'Interface') : own;
    return shown.filter((i, k) => shown.findIndex((j) => j.declaredBy === i.declaredBy) === k); // ONE dependency per declaring unit (D1: `{ Model }` + `type { Init }` are one unit)
  }

  /**
   * The model facts of `c` the grammar of record does NOT render (spec/thinglish.md G5, the HELD table), each by name:
   * the identity every element carries (F3: `ModelUnit.uuid`),
   * then `TypeAliasModel <name>` and `ImportModel.isTypeOnly <name>` per occurrence.
   * Exactly these and nothing else are absent from the file.
   */
  held(c: ClassModel): string[] {
    const carried = ['ModelUnit.uuid'];
    return [...carried, ...c.typeAliases.map((t) => `TypeAliasModel ${t.name}`), ...c.relationships.filter((r) => r.kind === 'dependency' && r.isTypeOnly).map((r) => `ImportModel.isTypeOnly ${r.target}`)]; // U1 S3: the stored fact is the dependency unit; its derived import carries the same isTypeOnly
  }

  /**
   * The TRANSLATION facts of `c` pure Thinglish does not show (rulings 1, 2): `isEntry`, an interface's `isAbstract`, the
   * `Interface` marker — each by name, so a gate can tell them from a dropped fact. The `<XModel>` binding is RENDERED (plan 4907913).
   */
  translated(c: ClassModel): string[] {
    const marker = this.isInterfaceLike(c) && [c.superclass, ...c.interfaces].some((t) => this.bare(t) === 'Interface') ? ['marker Interface'] : [];
    return [...(c.isEntry ? ['isEntry'] : []), ...(this.isInterfaceLike(c) && c.isAbstract ? ['isAbstract'] : []), ...marker];
  }

  protected override defaults(): Init<ClassModel> {
    return {
      ...super.defaults(),
      name: 'M2ThingClass',
      language: 'Thing',
      namespace: '',
    };
  }

  /** `com.ceruleanCircle.<namespace>` — the system folders above the package read from the layout, the RELATIVE namespace from the model (I4c). */
  protected namespaceOf(c: ClassModel): string {
    const rooted = this.packageFolderNamespace(c).split('.'); // the package FOLDER's place below Components (com.ceruleanCircle.Web4MDA)
    const qualified = this.layoutOf().packageQualifiedName.split('.'); // what the MODEL's namespaces carry (P2a: asked of the catalog via the layout)
    const above = rooted.slice(0, rooted.length - qualified.length); // the system folders ABOVE what the model carries — empty once P2b roots namespaces at Components
    return [...above, ...(c.namespace === '' ? qualified : c.namespace.split('.'))].join('.');
  }

  /** `<namespace of the declaring class>.<Name>.<version>` — the version is the declaring class's Version folder. */
  protected dependencyOf(c: ClassModel, i: ImportModel): string {
    const declaring = this.declaring(i.declaredBy);
    return `${this.namespaceOf(declaring)}.${i.declaredBy}.${this.versionOf(declaring)}`;
  }

  /** The class or interface header: modifiers (G1), type parameters, `extends` / `implements` with their bound type arguments. */
  protected headerOf(c: ClassModel): string {
    const params = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;
    if (this.isInterfaceLike(c)) {
      const container = this.levelTargets(c, 'containedBy'); // rule 12: a role-less containedBy is an interface header clause too (ONE type)
      if (container.length > 1) throw new Error(`M2ThingClass: interface ${c.name} is containedBy ${container.join(', ')} — the interface rule takes ONE`);
      return `interface ${c.name}${params}${this.listed(' extends ', this.supersOf(c))}${container.map((t) => ` containedBy ${t}`).join('')} {`;
    }
    const modifiers = c.isAbstract ? 'abstract ' : ''; // no `entry` (ruling 1): isEntry is a translation fact
    const extended = c.superclass === '' ? '' : ` extends ${c.superclass}`; // the owner HOLDS its model: `<XModel>` rendered (plan 4907913)
    const implemented = this.listed(' implements ', c.interfaces);
    const container = this.levelTargets(c, 'containedBy').map((t) => ` containedBy ${t}`).join('');
    const metaclasses = this.levelTargets(c, 'instanceOf');
    const instanceOf = metaclasses.length === 0 ? '' : ` instanceOf ${metaclasses.join(', ')}`;
    return `${modifiers}class ${c.name}${params}${extended}${implemented}${container}${instanceOf} {`;
  }

  /** The class-level targets of one kind, each target once. */
  protected levelTargets(c: ClassModel, kind: string): string[] {
    const targets = this.classLevel(c, kind).map((r) => r.target);
    return targets.filter((t, k) => targets.indexOf(t) === k);
  }

  /** An original interface, or a model — in pure Thinglish EVERY model is an interface (plan 4907913, Tron 2026-10-03). */
  protected isInterfaceLike(c: ClassModel): boolean {
    return c.isInterface || this.models.has(c.name);
  }

  /** The supertypes of an interface: its extends + implements minus the TS/JS marker `Interface` (ruling 2). */
  protected supersOf(c: ClassModel): string[] {
    if (!this.isInterfaceLike(c)) return [];
    return [...(c.superclass === '' ? [] : [c.superclass]), ...c.interfaces].filter((t) => this.bare(t) !== 'Interface');
  }

  private listed(keyword: string, types: string[]): string {
    return types.length === 0 ? '' : `${keyword}${types.join(', ')}`;
  }

  /** Whether `c` descends `ancestor` along the catalog's own superclass chain. */
  private descends(c: ClassModel, ancestor: string): boolean {
    let k = this.declared.get(this.bare(c.superclass));
    for (let depth = 0; k !== undefined && depth < 64; depth += 1) {
      if (k.name === ancestor) return true;
      k = this.declared.get(this.bare(k.superclass));
    }
    return false;
  }

  /** `{ static | private | protected | override | readonly } attribute name: type [= expr]` (G1). */
  protected override attributeLine(a: FieldModel): string {
    const modifiers = `${a.isStatic ? 'static ' : ''}${a.visibility === 'public' ? '' : `${a.visibility} `}${a.isOverride ? 'override ' : ''}${a.isReadonly ? 'readonly ' : ''}`;
    return `  ${modifiers}attribute ${a.name}${this.typeText(a.type)}${a.initializer === '' ? '' : ` = ${a.initializer}`}`;
  }

  /** Every MEMBER relationship end the class holds — a named `contains` / `containedBy` / `references` end (G4). */
  protected override ends(c: ClassModel): RelationshipModel[] {
    return c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy' || r.kind === 'part' || r.kind === 'references' || r.kind === 'derived') && r.name !== '');
  }

  /**
   * The CLASS-LEVEL relationships of one kind (oopPO F4/F5): a role-less `containedBy` (no name) and every `instanceOf`
   * (the metaclass lineage) are header clauses like `extends` / `implements`. A class-level fact the header cannot carry
   * — or a member end without an identifier name — is a named error: never invented, never dropped (TH5).
   */
  protected classLevel(c: ClassModel, kind: string): RelationshipModel[] {
    const odd = c.relationships.filter((r) => r.kind !== 'generalization' && r.kind !== 'realization' && r.kind !== 'dependency' && !this.ends(c).includes(r) && !(r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === '')));
    const strange = this.ends(c).filter((r) => !/^\w+$/.test(r.name));
    if (odd.length > 0 || strange.length > 0) throw new Error(`M2ThingClass: ${c.name} has a relationship the grammar cannot express: ${[...odd, ...strange].map((r) => `${r.kind} '${r.name}'`).join(', ')}`);
    if (this.isInterfaceLike(c) && c.relationships.some((r) => r.kind === 'instanceOf')) throw new Error(`M2ThingClass: interface ${c.name} is instanceOf — the interface rule has no clause for it (rule 12 admits containedBy only)`);
    return c.relationships.filter((r) => r.kind === kind && (kind === 'instanceOf' || r.name === ''));
  }

  /**
   * `relationship` to one, `collection` to many: `name[?]: Target kind [redefines name]` (G4). The TypeScript optional
   * marker `?` IS the lower bound 0 (oopPO F2): `x?` = 0..1 / 0..n, `x` = 1 / 1..n — no new keyword.
   */
  protected endLine(r: RelationshipModel): string {
    const end = this.end(r);
    return `  ${end.isMany ? 'collection' : 'relationship'} ${end.name}${end.isMany && end.isOptional ? '?' : ''}: ${end.target}${end.isMany ? '' : ' | null'} ${end.kind}${end.redefines === '' ? '' : ` redefines ${end.redefines}`}${end.initializer === '' ? '' : ` = ${end.initializer.replace(/\s*\n\s*/g, ' ')}`}`;
  }

  /** A getter is a `property … get`; any other method is `name(params): type` — TypeScript body verbatim, or `;` when abstract (G2). */
  protected override methodLines(m: MethodModel, c: ClassModel): string[] {
    const modifiers = `${m.isAbstract && !this.isInterfaceLike(c) ? 'abstract ' : ''}${m.isStatic ? 'static ' : ''}${m.visibility === 'public' ? '' : `${m.visibility} `}${m.isOverride ? 'override ' : ''}${m.isAsync ? 'async ' : ''}`;
    const signature = m.isGetter
      ? `${modifiers}property ${m.name}${this.typeText(m.returnType)} get`
      : `${modifiers}${m.name}${m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`}(${m.parameters.map((p) => this.parameterText(p)).join(', ')})${this.typeText(m.returnType)}`;
    if (m.isAbstract || (this.isInterfaceLike(c) && m.body.length === 0)) return [`  ${signature};`];
    return [`  ${signature} {`, ...m.body.map((l) => (l === '' ? '' : `    ${l}`)), '  }'];
  }

  /** `[...] name [?] : type [= expr]` — TypeScript-shaped (G3). */
  protected override parameterText(p: ParameterModel): string {
    return `${p.isRest ? '...' : ''}${p.name}${p.isOptional ? '?' : ''}${this.typeText(p.type)}${p.defaultValue === '' ? '' : ` = ${p.defaultValue}`}`;
  }

  /** `: type`, OPTIONAL (oopPO F1, G3 TypeScript-shaped): an untyped attribute / parameter / return renders no annotation — nothing is lost. */
  protected typeText(type: string): string {
    return type === '' ? '' : `: ${type}`;
  }

  /** The class model that declares `name`: a catalogued class, or the ONE placed unit (M1Catalog). Never guessed. */
  private declaring(name: string): ClassModel {
    const found = this.declared.get(name);
    if (found === undefined) throw new Error(`M2ThingClass: '${name}' is declared by no catalogued class (or createExisting(catalog) was not asked) — a dependency is never guessed`);
    return found;
  }

  /** The package root, read from the layout: the folder names below `Components` down to the Package's own folder. */
  private packageFolderNamespace(c: ClassModel): string {
    const names = this.trail(c);
    const start = names.indexOf('Components') + 1;
    const pkgFolder = names.indexOf(this.layoutOf().packageName, start); // the package FOLDER, found by its NAME (identity) …
    return names.slice(start, pkgFolder + 1).join('.'); // … its place below Components, as a dotted namespace
  }

  /** The Version folder a class lives in: the folder right above its `src`. */
  private versionOf(c: ClassModel): string {
    const names = this.trail(c);
    return names[names.indexOf('src') - 1] ?? '';
  }

  /** The folder names from the layout root down to `c`'s folder — asked of the layout ONCE per class (a dependency repeats). */
  private trail(c: ClassModel): string[] {
    const known = this.trails.get(c.name);
    if (known !== undefined) return known;
    const names = this.layoutOf().classFolder(c.name, this.directory).breadcrumb.map((f) => f.name);
    this.trails.set(c.name, names);
    return names;
  }

  private layoutOf(): M1Layout {
    if (this.home === undefined) throw new Error('M2ThingClass: no layout — qualified names are derived from it; within(layout) first');
    return this.home;
  }
}

M2ThingClass.start();
