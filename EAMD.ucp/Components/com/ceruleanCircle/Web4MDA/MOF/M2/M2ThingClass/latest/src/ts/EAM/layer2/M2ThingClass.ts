import { AttributeModel } from '../../../../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { ImportModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import type { M1Catalog } from '../../../../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Class } from '../../../../../../../M1/M1Class/latest/src/ts/EAM/layer2/M1Class.js';
import type { M1Layout } from '../../../../../../../M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { MethodModel } from '../../../../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { ParameterModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { RelationshipModel } from '../../../../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';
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
  private inlined: Map<string, ClassModel> = new Map();
  private hosts: Map<string, string> = new Map();

  constructor() {
    super();
  }

  override get extension(): string {
    return 'class.thing';
  }

  override extensionOf(c: ClassModel): string {
    return this.isInterfaceLike(c) ? 'interface.thing' : 'class.thing';
  }

  override get directory(): string {
    return 'thinglish';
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
    if (this.home === undefined) this.within(catalog.homeLayout(''));
    const classes = catalog.classes();
    this.declared = new Map();
    for (const k of [...classes, catalog.placedModel()]) this.declared.set(k.name, k);
    this.plan(classes);
    return classes.map((c) => this.create(c));
  }

  /**
   * Which model is inlined where (Tron rulings 4, 5, 7 + oopPO's derived rule): a model is INLINED into its owner when
   * exactly ONE non-model class binds it (`typeArguments`), no other class imports it and no class extends it; every
   * other model renders as an INTERFACE its owners implement. Derived from the catalog — never a hand list.
   */
  protected plan(classes: ClassModel[]): void {
    this.models = new Set(classes.filter((c) => c.name === 'Model' || this.descends(c, 'Model')).map((c) => c.name));
    this.inlined = new Map();
    this.hosts = new Map();
    for (const name of this.models) {
      const owners = classes.filter((c) => !this.models.has(c.name) && this.boundModels(c).includes(name));
      const owner = owners[0];
      const model = this.declared.get(name);
      if (owners.length !== 1 || owner === undefined || model === undefined) continue;
      const referred = classes.some((c) => c.name !== owner.name && c.name !== name && c.imports.some((i) => i.declaredBy === name));
      const extended = classes.some((c) => this.bare(c.superclass) === name);
      if (referred || extended) continue;
      this.inlined.set(owner.name, model);
      this.hosts.set(name, owner.name);
    }
  }

  /** No file of its own for an inlined model; the renamed model (ItemView) is written under its new name by derived(). */
  override sourceOf(c: ClassModel): string {
    if (this.hosts.has(c.name) || this.renamed(c.name) !== c.name) return '';
    return this.unitOf(c);
  }

  /** Ruling 6: the renamed model's unit, in a file named after its NEW type name (file = type). */
  override async derived(m1: M1Class, layout: M1Layout): Promise<string[]> {
    const c = m1.classModel;
    if (this.hosts.has(c.name) || this.renamed(c.name) === c.name) return [];
    const folder = new NodeJSFolder().init({
      name: layout.classFolder(c.name, this.directory).path,
    });
    await folder.create();
    const file = folder.file(`${this.renamed(c.name)}.${this.extensionOf(c)}`);
    await file.writeAtomic(this.unitOf(c));
    return [file.path];
  }

  /**
   * One unit: namespace, dependencies, header, then the members in Tron's order, one per line — attributes, properties,
   * relationships, collections, methods. An owner lists its inlined model's members first, the model's own then its own.
   */
  protected unitOf(c: ClassModel): string {
    const hosted = this.inlined.get(c.name);
    const imports = this.dependenciesOf(c, hosted);
    const lines = [`namespace ${this.namespaceOf(c)}`];
    if (imports.length > 0) lines.push('');
    for (const i of imports) lines.push(`dependency ${this.dependencyOf(c, i)}`);
    lines.push('', this.headerOf(c));
    const from = hosted === undefined ? [c] : [hosted, c];
    const methods = from.flatMap((k) => k.methods);
    const ends = from.flatMap((k) => this.ends(k));
    const groups = [
      from.flatMap((k) => k.attributes).map((a) => [this.attributeLine(a)]),
      methods.filter((m) => m.isGetter).map((m) => this.methodLines(m, c)),
      ends.filter((r) => !this.end(r).isMany).map((r) => [this.endLine(r)]),
      ends.filter((r) => this.end(r).isMany).map((r) => [this.endLine(r)]),
      methods.filter((m) => !m.isGetter).map((m) => this.methodLines(m, c)),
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

  /**
   * The dependencies a unit shows: its own and its inlined model's, minus every inlined model (it has no unit), minus the
   * TS/JS `Interface` marker of an interface (ruling 2); the re-based ItemView depends on its new supertypes (ruling 6).
   */
  protected dependenciesOf(c: ClassModel, hosted: ClassModel | undefined): ImportModel[] {
    const supers = this.supersOf(c);
    const own = [...c.imports, ...(hosted === undefined ? [] : hosted.imports)].filter((i) => !this.hosts.has(i.declaredBy) && i.declaredBy !== c.name);
    const shown = this.isInterfaceLike(c) ? own.filter((i) => i.declaredBy !== 'Interface' && !(this.rebased(c) && i.declaredBy === this.bare(c.superclass))) : own;
    const added = this.rebased(c)
      ? supers.map((t) =>
          new ImportModel().init({
            name: t,
            declaredBy: t,
          }),
        )
      : [];
    const all = [...shown, ...added];
    return all.filter((i, k) => all.findIndex((j) => j.declaredBy === i.declaredBy) === k); // ONE dependency per declaring unit (D1: `{ Model }` + `type { Init }` are one unit)
  }

  /**
   * The model facts of `c` the grammar of record does NOT render (spec/thinglish.md G5, the HELD table), each by name:
   * the identity every element carries (F3: `TypedModel.uuid` — the presentation fields are rendered on ItemView, ruling 6),
   * then `TypeAliasModel <name>` and `ImportModel.isTypeOnly <name>` per occurrence.
   * Exactly these and nothing else are absent from the file.
   */
  held(c: ClassModel): string[] {
    const carried = ['TypedModel.uuid']; // the presentation fields are RENDERED on ItemView now (ruling 6, spec v6 held table, oopTester D3)
    const hosted = this.inlined.get(c.name);
    const from = hosted === undefined ? [c] : [hosted, c];
    return [...carried, ...from.flatMap((k) => k.typeAliases.map((t) => `TypeAliasModel ${t.name}`)), ...from.flatMap((k) => k.imports.filter((i) => i.isTypeOnly).map((i) => `ImportModel.isTypeOnly ${i.name}`))];
  }

  /**
   * The TRANSLATION facts of `c` pure Thinglish does not show (rulings 1, 2, 4, 5): `isEntry`, the `<XModel>` binding,
   * an interface's `isAbstract`, the `Interface` marker — each by name, so a gate can tell them from a dropped fact.
   */
  translated(c: ClassModel): string[] {
    const bindings = Object.entries(c.typeArguments).flatMap(([k, v]) => v.filter((t) => this.models.has(t)).map((t) => `binding ${k}<${t}>`));
    const marker = this.isInterfaceLike(c) && [c.superclass, ...c.interfaces].some((t) => this.bare(t) === 'Interface') ? ['marker Interface'] : [];
    return [...(c.isEntry ? ['isEntry'] : []), ...(this.isInterfaceLike(c) && c.isAbstract ? ['isAbstract'] : []), ...bindings, ...marker, ...(this.hosts.has(c.name) ? [`inlined into ${this.hosts.get(c.name) ?? ''}`] : [])];
  }

  protected override defaults(): Init<ClassModel> {
    return {
      ...super.defaults(),
      name: 'M2ThingClass',
      language: 'Thing',
      namespace: '',
    };
  }

  /** `com.ceruleanCircle.Web4MDA[.<namespace>]` — the package root read from the layout's folders, the rest from the model. */
  protected namespaceOf(c: ClassModel): string {
    return c.namespace === '' ? this.packageName(c) : `${this.packageName(c)}.${c.namespace}`;
  }

  /** `<namespace of the declaring class>.<Name>.<version>` — the version is the declaring class's Version folder. */
  protected dependencyOf(c: ClassModel, i: ImportModel): string {
    const declaring = this.declaring(i.declaredBy);
    return `${this.namespaceOf(declaring)}.${this.renamed(i.declaredBy)}.${this.versionOf(declaring)}`;
  }

  /** The class or interface header: modifiers (G1), type parameters, `extends` / `implements` with their bound type arguments. */
  protected headerOf(c: ClassModel): string {
    const params = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;
    if (this.isInterfaceLike(c)) {
      this.classLevel(c, 'instanceOf'); // the interface rule has no class-level clause: any such fact is a named error, never dropped
      return `interface ${this.renamed(c.name)}${params}${this.listed(' extends ', this.supersOf(c))} {`;
    }
    const modifiers = c.isAbstract ? 'abstract ' : ''; // no `entry` (ruling 1): isEntry is a translation fact
    const extended = c.superclass === '' ? '' : ` extends ${this.unbound(c.superclass)}`;
    const implemented = this.listed(' implements ', [...c.interfaces.map((i) => this.unbound(i)), ...this.implementedModels(c)]);
    const container = this.levelTargets(c, 'containedBy').map((t) => ` containedBy ${t}`).join('');
    const metaclasses = this.levelTargets(c, 'instanceOf');
    const instanceOf = metaclasses.length === 0 ? '' : ` instanceOf ${metaclasses.join(', ')}`;
    return `${modifiers}class ${c.name}${params}${extended}${implemented}${container}${instanceOf} {`;
  }

  /** The class-level targets of one kind for a class AND its inlined model (the model's facts move with it), each target once. */
  protected levelTargets(c: ClassModel, kind: string): string[] {
    const hosted = this.inlined.get(c.name);
    const targets = [...this.classLevel(c, kind), ...(hosted === undefined ? [] : this.classLevel(hosted, kind))].map((r) => r.target);
    return targets.filter((t, k) => targets.indexOf(t) === k);
  }

  /** An original interface, or a model rendered as one (rulings 5, 6, 7) — every model that is not inlined. */
  protected isInterfaceLike(c: ClassModel): boolean {
    return c.isInterface || (this.models.has(c.name) && !this.hosts.has(c.name));
  }

  /** Ruling 6: the one model RENAMED in pure Thinglish (`ItemModel` → `ItemView`); every other name is itself. */
  protected renamed(name: string): string {
    return name === 'ItemModel' ? 'ItemView' : name;
  }

  /** Ruling 6: ItemView is RE-BASED on `View, Displayable` instead of its TS/JS superclass. */
  protected rebased(c: ClassModel): boolean {
    return this.renamed(c.name) !== c.name;
  }

  /** The supertypes of an interface: its extends + implements minus the TS/JS marker `Interface` (ruling 2), names as rendered. */
  protected supersOf(c: ClassModel): string[] {
    if (!this.isInterfaceLike(c)) return [];
    if (this.rebased(c)) return ['View', 'Displayable'];
    return [...(c.superclass === '' ? [] : [c.superclass]), ...c.interfaces].filter((t) => this.bare(t) !== 'Interface').map((t) => this.renamed(t));
  }

  /**
   * A class's model interfaces (rulings 4, 5 — LOSSLESS, oopPO D2): every bound model that is NOT inlined, plus the BASE of
   * its inlined model (Web4MDA implements ItemView, SecureTransport implements TaggedComponentModel) — a model's base is a
   * fact of the model, so the owner carries it.
   */
  protected implementedModels(c: ClassModel): string[] {
    const bound = this.boundModels(c).filter((n) => !this.hosts.has(n)).map((n) => this.renamed(n));
    const hosted = this.inlined.get(c.name);
    const base = hosted === undefined ? '' : this.bare(hosted.superclass);
    return base === '' || bound.includes(this.renamed(base)) ? bound : [...bound, this.renamed(base)];
  }

  /** `X<M>` without its model binding (ruling 4/5: the `<XModel>` binding is a translation fact); other type arguments stay. */
  protected unbound(type: string): string {
    const m = /^(\w+)<(.+)>$/.exec(type);
    if (m === null) return type;
    const args = (m[2] ?? '').split(',').map((a) => a.trim());
    return args.every((a) => this.models.has(a)) ? (m[1] ?? type) : type;
  }

  /** The models a class binds through its type arguments. */
  protected boundModels(c: ClassModel): string[] {
    return Object.values(c.typeArguments).flatMap((v) => v.filter((t) => this.models.has(t)));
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
  protected override attributeLine(a: AttributeModel): string {
    const modifiers = `${a.isStatic ? 'static ' : ''}${a.visibility === 'public' ? '' : `${a.visibility} `}${a.isOverride ? 'override ' : ''}${a.isReadonly ? 'readonly ' : ''}`;
    return `  ${modifiers}attribute ${a.name}${this.typeText(a.type)}${a.initializer === '' ? '' : ` = ${a.initializer}`}`;
  }

  /** Every MEMBER relationship end the class holds — a named `contains` / `containedBy` / `references` end (G4). */
  protected override ends(c: ClassModel): RelationshipModel[] {
    return c.relationships.filter((r) => (r.kind === 'contains' || r.kind === 'containedBy' || r.kind === 'references') && r.name !== '');
  }

  /**
   * The CLASS-LEVEL relationships of one kind (oopPO F4/F5): a role-less `containedBy` (no name) and every `instanceOf`
   * (the metaclass lineage) are header clauses like `extends` / `implements`. A class-level fact the header cannot carry
   * — or a member end without an identifier name — is a named error: never invented, never dropped (TH5).
   */
  protected classLevel(c: ClassModel, kind: string): RelationshipModel[] {
    const odd = c.relationships.filter((r) => r.kind !== 'generalization' && r.kind !== 'realization' && !this.ends(c).includes(r) && !(r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === '')));
    const strange = this.ends(c).filter((r) => !/^\w+$/.test(r.name));
    if (odd.length > 0 || strange.length > 0) throw new Error(`M2ThingClass: ${c.name} has a relationship the grammar cannot express: ${[...odd, ...strange].map((r) => `${r.kind} '${r.name}'`).join(', ')}`);
    if (c.isInterface && c.relationships.some((r) => r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === ''))) throw new Error(`M2ThingClass: interface ${c.name} has a class-level relationship — the interface rule has no clause for it`);
    return c.relationships.filter((r) => r.kind === kind && (kind === 'instanceOf' || r.name === ''));
  }

  /**
   * `relationship` to one, `collection` to many: `name[?]: Target kind [redefines name]` (G4). The TypeScript optional
   * marker `?` IS the lower bound 0 (oopPO F2): `x?` = 0..1 / 0..n, `x` = 1 / 1..n — no new keyword.
   */
  protected endLine(r: RelationshipModel): string {
    const end = this.end(r);
    return `  ${end.isMany ? 'collection' : 'relationship'} ${end.name}${end.isOptional ? '?' : ''}: ${end.target} ${end.kind}${end.redefines === '' ? '' : ` redefines ${end.redefines}`}`;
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
  private packageName(c: ClassModel): string {
    const names = this.trail(c);
    const start = names.indexOf('Components') + 1;
    return names.slice(start, names.indexOf(this.layoutOf().packageName, start) + 1).join('.');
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
