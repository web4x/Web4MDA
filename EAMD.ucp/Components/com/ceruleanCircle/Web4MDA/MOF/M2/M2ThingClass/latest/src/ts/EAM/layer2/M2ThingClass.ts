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

  constructor() {
    super();
  }

  override get extension(): string {
    return 'class.thing';
  }

  override extensionOf(c: ClassModel): string {
    return c.isInterface ? 'interface.thing' : 'class.thing';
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
    return classes.map((c) => this.create(c));
  }

  override sourceOf(c: ClassModel): string {
    const lines = [`namespace ${this.namespaceOf(c)}`];
    if (c.imports.length > 0) lines.push('');
    for (const i of c.imports) lines.push(`dependency ${this.dependencyOf(c, i)}`);
    lines.push('');
    lines.push(this.headerOf(c));
    for (const a of c.attributes) lines.push(this.attributeLine(a));
    for (const r of this.ends(c)) lines.push(this.endLine(r));
    for (const m of c.methods) {
      lines.push('');
      lines.push(...this.methodLines(m, c));
    }
    lines.push('}');
    return lines.join('\n') + '\n';
  }

  /**
   * The model facts of `c` the grammar of record does NOT render (spec/thinglish.md G5, the HELD table), each by name:
   * the identity and presentation every element carries (F3: `TypedModel.uuid`, `ItemModel.displayName` / `icon` /
   * `badge` / `description`), then `TypeAliasModel <name>` and `ImportModel.isTypeOnly <name>` per occurrence.
   * Exactly these and nothing else are absent from the file.
   */
  held(c: ClassModel): string[] {
    const carried = ['TypedModel.uuid', 'ItemModel.displayName', 'ItemModel.icon', 'ItemModel.badge', 'ItemModel.description'];
    return [...carried, ...c.typeAliases.map((t) => `TypeAliasModel ${t.name}`), ...c.imports.filter((i) => i.isTypeOnly).map((i) => `ImportModel.isTypeOnly ${i.name}`)];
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
    return `${this.namespaceOf(declaring)}.${i.declaredBy}.${this.versionOf(declaring)}`;
  }

  /** The class or interface header: modifiers (G1), type parameters, `extends` / `implements` with their bound type arguments. */
  protected headerOf(c: ClassModel): string {
    const params = c.typeParameters.length === 0 ? '' : `<${c.typeParameters.join(', ')}>`;
    if (c.isInterface) {
      this.classLevel(c, 'instanceOf'); // the interface rule has no class-level clause: any such fact is a named error, never dropped
      const supers = [...(c.superclass === '' ? [] : [c.superclass]), ...c.interfaces];
      return `interface ${c.name}${params}${supers.length === 0 ? '' : ` extends ${supers.join(', ')}`} {`;
    }
    const modifiers = `${c.isAbstract ? 'abstract ' : ''}${c.isEntry ? 'entry ' : ''}`;
    const extended = c.superclass === '' ? '' : ` extends ${c.superclass}`;
    const implemented = c.interfaces.length === 0 ? '' : ` implements ${c.interfaces.join(', ')}`;
    const container = this.classLevel(c, 'containedBy').map((r) => ` containedBy ${r.target}`).join('');
    const metaclasses = this.classLevel(c, 'instanceOf').map((r) => r.target);
    const instanceOf = metaclasses.length === 0 ? '' : ` instanceOf ${metaclasses.join(', ')}`;
    return `${modifiers}class ${c.name}${params}${extended}${implemented}${container}${instanceOf} {`;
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
    const modifiers = `${m.isAbstract || c.isInterface ? 'abstract ' : ''}${m.isStatic ? 'static ' : ''}${m.visibility === 'public' ? '' : `${m.visibility} `}${m.isOverride ? 'override ' : ''}${m.isAsync ? 'async ' : ''}`;
    const signature = m.isGetter
      ? `${modifiers}property ${m.name}${this.typeText(m.returnType)} get`
      : `${modifiers}${m.name}${m.typeParameters.length === 0 ? '' : `<${m.typeParameters.join(', ')}>`}(${m.parameters.map((p) => this.parameterText(p)).join(', ')})${this.typeText(m.returnType)}`;
    if (m.isAbstract || c.isInterface) return [`  ${signature};`];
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
