import type { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { DefaultFolder } from '../../../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { FileModel } from '../../../../../../../../latest/src/ts/EAM/layer3/FileModel.js';
import { Namespace } from '../../../../../../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { Version } from '../../../../../../../../Version/latest/src/ts/EAM/layer2/Version.js';
import { Web4MDA } from '../../../../../../../../latest/src/ts/EAM/layer2/Web4MDA.js';
import type { M1Catalog } from '../../../../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/**
 * M1Layout — the EAMD.ucp layout of the generated tree as OBJECTS (spec/eamd-ucp.md, increment 3). ONE class owns
 * the layout: it builds `<root>/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/…` from Folder, Namespace,
 * Version and the real component instances, and every generator asks it for a Folder and writes at that Folder's
 * derived `path` (AC5) — no generator concatenates a layout string.
 *
 * Everything placed is DERIVED from the catalog's own data (never a hand list):
 * - layer (rule 5): interface or model → layer3, implements View → layer5, any other class → layer2;
 * - grouping (rule 6): a class descending from UcpComponent → its own component folder; the model it binds (the
 *   first `typeArguments.UcpComponent` up its chain) and the interfaces only it realises → units inside it; shared
 *   models/interfaces and every other class → the Package's own `src`. `Web4MDA` is the Package itself, so its own
 *   class is a unit of the Package, never a component nested inside itself.
 * - import specifiers (rule 8): the RELATIVE walk between two Folders' breadcrumbs, never concatenated.
 */
export class M1Layout extends UcpComponent<FileModel> {
  /** The REAL component classes, loaded once by `load()` — explicit, never whatever happened to be imported. */
  private static components: Map<string, new () => UcpComponent> = new Map();
  private root: DefaultFolder | undefined = undefined;
  private pkg: UcpComponent | undefined = undefined;
  private latest: Version | undefined = undefined;
  private models: Map<string, ClassModel> = new Map();
  private owners: Map<string, string> = new Map();
  private layers: Map<string, string> = new Map();
  private users: Map<string, string[]> | undefined = undefined;
  private placed: string = '';
  private packageNamed: string = '';
  private packageQualified: string = '';
  private visiting: Set<string> = new Set();
  private decided: Map<string, string> = new Map();
  private componentFacts: Map<string, boolean> = new Map();
  private places: Map<string, string> = new Map();
  private cuts: number = 0;
  private standIn: boolean = false;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1.M1Layout';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileModel] };
  }

  /** The package this repository IS — the Package folder of the layout. */
  get packageName(): string {
    return this.packageNamed; // DERIVED from the catalog in populate (AC9: the package name is never typed) — the OWNER identity inside the layout, never a namespace
  }
  /** The package's QUALIFIED name — the catalog's `packageQualifiedName()`, held for the renderers (spec/eamd-ucp.md rule 6, AC9). */
  get packageQualifiedName(): string {
    return this.packageQualified; // the catalog's packageQualifiedName(), held by the layout for its renderers (spec/eamd-ucp.md rule 6, AC9)
  }

  /**
   * Lays out the REPOSITORY's own component tree (spec 12 rule 6, Tron (a)): `[<base>/]EAMD.ucp/Components/com/ceruleanCircle/…`
   * — where every generated language lives, beside the TypeScript. `base` '' is the repository itself; a test passes a
   * scratch directory. Each component folder IS the component — a real instance of its class carrying its own name
   * (D1). The classes must be loaded first (`await M1Layout.load(catalog)`); a missing one is a named error.
   */
  layOutHome(catalog: M1Catalog, base = ''): this {
    this.root = new DefaultFolder().init({
      name: base === '' ? 'EAMD.ucp' : base,
    });
    return this.populate(catalog, this.plain(base === '' ? this.root : this.plain(this.root, 'EAMD.ucp'), 'Components'));
  }

  /** Below the components folder, the same for every root: the Package, its namespaces, one folder per component. */
  private populate(catalog: M1Catalog, components: UcpComponent): this {
    this.packageNamed = catalog.packageModel().name; // the package NAME and its QUALIFIED NAME, both asked of the catalog (spec/eamd-ucp.md rule 6, AC9)
    this.packageQualified = catalog.packageQualifiedName();
    this.pkg = new Web4MDA().init();
    Namespace.declare(this.packageQualified.split('.').slice(0, -1).join('.'), components).add(this.pkg); // P2: the root is DERIVED — the package's qualified name minus its own last segment (rule 7a), never a literal
    this.latest = Version.latest(this.pkg);
    const classes = catalog.classes(); // ONE fresh build for the whole population (CHAIN_CPU: classes() rebuilds every model per call)
    for (const c of classes) this.models.set(c.name, c);
    this.refuseCycles();
    for (const c of classes) this.layers.set(c.name, this.layerOf(c));
    this.users = catalog.dependencyUsers(); // the I2 dependency facts, opposite end for every class in one pass: who USES a class (rule 6)
    this.placed = catalog.placedModel().name; // the ONE placed MOF unit (d2cf919): known BEFORE any owner is derived
    for (const c of classes) this.owners.set(c.name, this.ownerOf(c));
    const placed = catalog.placedModel(); // the ONE uncatalogued MOF unit (Tron d2cf919) — PLACED at its fixed location (design (a))
    this.models.set(placed.name, placed);
    this.layers.set(placed.name, this.layerOf(placed));
    this.owners.set(placed.name, this.ownerOf(placed));
    M1Layout.components.set(placed.name, catalog.placedClass);
    for (const owner of new Set(this.owners.values())) if (owner !== this.packageName) this.component(owner);
    return this;
  }

  /** A namespace CYCLE is refused BY NAME before any owner is derived or anything written (oopPO I5c 6): a component packaged, at any depth, inside itself through other components. Names every unit of the cycle; symmetric with the EMPTY / MIXED refusals. */
  private refuseCycles(): void {
    for (const c of this.models.values()) {
      if (!this.isComponent(c.name)) continue;
      const chain = [c.name];
      for (let k = this.containerOf(c); k !== ''; ) {
        if (chain.includes(k)) {
          const cycle = chain.slice(chain.indexOf(k));
          throw new Error(`M1Layout: a namespace CYCLE — ${[...cycle, k].join(' -> ')}: ${cycle.join(' and ')} are packaged in each other; refused before anything is written`);
        }
        chain.push(k);
        const m = this.models.get(k);
        if (m === undefined) break;
        k = this.containerOf(m);
      }
    }
  }

  /**
   * Loads the REAL class of every component the catalog derives (a class descending from UcpComponent), by its
   * file name (file = class). Explicit and once per process: the tree never depends on incidental imports.
   */
  static pathsOnly(catalog: M1Catalog, base = ''): M1Layout {
    const probe = new M1Layout().init();
    probe.standIn = true; // a PATH-ONLY layout: component folders are stood in by DefaultFolder — no class is imported
    return probe.layOutHome(catalog, base);
  }

  static async load(catalog: M1Catalog): Promise<void> {
    const probe = M1Layout.pathsOnly(catalog);
    for (const c of catalog.classes()) {
      if (!probe.isComponent(c.name) || M1Layout.components.has(c.name)) continue;
      const realised = catalog.foundAt(c.name).split('/').filter((s) => s !== '').slice(0, -2).map((name) => ({ name })); // <component>/latest where its model source SITS — never the DERIVED place a pending move() names (plan d729ecd I4b: moves compose, generate realises)
      const here = decodeURIComponent(new URL('./', import.meta.url).pathname).split('/').filter((s) => s !== '').map((name) => ({ name }));
      const specifier = `./${probe.walk(here, [...realised, ...['src', 'ts', 'EAM', probe.layerOf(c)].map((name) => ({ name }))], `${c.name}.js`)}` as const; // the layout's own relative walk, RELATIVE BY TYPE (`./${string}`)
      const module = await import(/* @vite-ignore */ specifier); // a computed specifier: the module is untyped by nature
      const ctor = module[c.name];
      if (ctor === undefined) throw new Error(`M1Layout.load: ${specifier} does not export a class '${c.name}'`);
      M1Layout.components.set(c.name, ctor);
    }
  }

  /** The layer of a class, derived from its model (rule 5). */
  layerOf(c: ClassModel): string {
    if (c.isInterface || this.descends(c.name, 'Model') || c.name === 'Model') return 'layer3';
    if (this.realises(c.name, 'View')) return 'layer5';
    if (this.realises(c.name, 'Process')) return 'layer4'; // the layer-4 marker (oopPO ruling a935551; first Process: BrowserFile)
    return 'layer2';
  }

  /** The component (or the Package) whose `src` holds a class (rule 6). */
  ownerOf(c: ClassModel): string {
    const known = this.decided.get(c.name);
    if (known !== undefined) return known;
    const cuts = this.cuts;
    const owner = this.decideOwner(c);
    if (this.cuts === cuts) this.decided.set(c.name, owner); // a value derived through the cycle guard is NOT final: never cached
    return owner;
  }

  /** The owner rules, in order (rule 6); memoised by ownerOf() per layout. */
  private decideOwner(c: ClassModel): string {
    if (c.name === this.packageName) return this.packageName;
    const unit = c.relationships.find((r) => r.kind === 'containedBy' && r.name === '');
    if (unit !== undefined) return unit.target;
    if (this.isComponent(c.name)) return c.name;
    const binders = [...this.models.values()].filter((k) => this.isComponent(k.name) && this.ownsModel(k.name, c.name)).map((k) => k.name);
    if (binders.length === 1 && binders[0] !== undefined) return binders[0]; // ruling A + rule 4 (b): an OWNED model is held by its owner — BEFORE the namespace container, at any depth (I5c)
    const container = this.containerOf(c);
    if (container !== '') return container;
    const realisers = [...this.models.values()].filter((k) => k.interfaces.map((i) => this.bare(i)).includes(c.name)).map((k) => k.name);
    if (c.isInterface && realisers.length === 1 && realisers[0] !== undefined && this.isComponent(realisers[0])) return realisers[0];
    return this.enclosing(c); // rule 6: shared -> the SMALLEST Package enclosing every user (oopPO, I4b F2)
  }

  /**
   * eamd-ucp rule 6 (oopPO, I4b F2): a shared interface, model or abstract class is a unit of the SMALLEST Package enclosing
   * every class that USES it — the users are the I2 dependency facts (M2AbstractDependency's derived dependants), never a hand
   * list, never its own move(); used by ONE component it lives in that component. Used by nothing, or in a cycle: the Package.
   */
  private enclosing(c: ClassModel): string {
    if (this.users === undefined) return this.packageName; // no facts yet
    if (this.visiting.has(c.name)) {
      this.cuts += 1; // a dependency cycle: the Package, provisionally
      return this.packageName;
    }
    this.visiting.add(c.name);
    const chains = (this.users.get(c.name) ?? []).map((u) => this.userEnclosures(u));
    this.visiting.delete(c.name);
    const first = chains[0];
    if (first === undefined) return this.packageName; // used by nothing: a unit of the Package
    return first.find((owner) => this.isPackageSegment(owner) && chains.every((chain) => chain.includes(owner))) ?? this.packageName; // rule 6 picks ONLY the Package segment (Tron 2026-10-05)
  }

  /** The Packages around one USER's owner. The exempt placed unit owns no units (d2cf919); an unknown user is an error, never a guess. */
  private userEnclosures(user: string): string[] {
    if (user === this.placed) return [this.packageName]; // the exempt placed unit owns no units: its users' shared classes stay in the Package (d2cf919)
    const model = this.models.get(user);
    if (model === undefined) throw new Error(`M1Layout: '${user}' uses a class but is not a laid-out class — no owner is guessed for it`);
    return this.enclosures(this.ownerOf(model));
  }

  /** An owner and every Package around it, innermost first: the owner, its container, …, the Package. */
  private enclosures(owner: string): string[] {
    const out = [owner];
    for (let c = this.models.get(owner); c !== undefined && this.containerOf(c) !== ''; c = this.models.get(this.containerOf(c))) out.push(this.containerOf(c));
    if (out[out.length - 1] !== this.packageName) out.push(this.packageName);
    return out;
  }

  /** The component a class is packaged in: the innermost COMPONENT segment of its relative namespace (Tron, DRY: I4c) — '' when none. */
  containerOf(c: ClassModel): string {
    if (c.name === this.packageName) return ''; // the PACKAGE sits AT its root: no segments, no container
    const known = this.places.get(c.namespace);
    if (known !== undefined) return known; // memoised by the NAMESPACE itself — the ONE location fact move() changes: a moved class asks under its NEW namespace and re-derives, by construction (P6)
    const segments = this.segmentsOf(c);
    let container = '';
    for (let i = segments.length - 1; i >= 0 && container === ''; i -= 1) if (this.isComponent(segments[i] ?? '')) container = segments[i] ?? '';
    this.places.set(c.namespace, container);
    return container;
  }

  /**
   * The COMPONENT whose own folder holds a class — the component itself, its bound model, a unit of a non-Package component —
   * or '' for a unit of a Package, which sits in its NAMESPACE folder: every namespace maps to a folder (Tron, eamd-ucp rule 2).
   */
  heldBy(c: ClassModel): string {
    const owner = this.ownerOf(c);
    if (owner === this.packageName) return '';
    return owner === c.name || !this.isPackage(owner) || this.ownsModel(owner, c.name) ? owner : '';
  }

  /** Whether an owner is a PACKAGE segment — the root Package or a component that contains components (rule 6 selects only these). */
  isPackageSegment(owner: string): boolean {
    return owner === this.packageName || this.isPackage(owner);
  }

  /** The segments of a class's relative namespace BELOW the package root — a missing root or an empty segment is a named error. */
  private segmentsOf(c: ClassModel): string[] {
    if (c.name === this.packageName) return []; // the PACKAGE sits AT the root it defines (rule 7a: its namespace is one level above its qualified name) — no segments below it
    const segments = c.namespace.split('.');
    const root = this.packageQualified.split('.'); // the package QUALIFIED name, all its segments (P2a) — never one segment by assumption
    if (segments.slice(0, root.length).join('.') !== this.packageQualified || segments.some((s) => s === '')) throw new Error(`M1Layout: ${c.name} has namespace '${c.namespace}' — a namespace is rooted at the package qualified name '${this.packageQualified}', never empty (Tron, I4c; P2a)`);
    return segments.slice(root.length);
  }

  /** A component that contains components IS a Package — derived, automatic and always (Tron, plan d729ecd). */
  isPackage(name: string): boolean {
    return [...this.models.values()].some((k) => this.containerOf(k) === name && this.isComponent(k.name));
  }

  /** The Folder a class is generated into for one language directory: `<owner>/latest/src/<dir>/EAM/<layer>`. */
  classFolder(name: string, directory: string): UcpComponent {
    const owner = this.owners.get(name);
    const layer = this.layers.get(name);
    if (owner === undefined || layer === undefined) throw new Error(`M1Layout: '${name}' is not a catalogued class — no layout folder is guessed for it`);
    return this.unitFolder(this.homeOf(name, owner), directory, layer);
  }

  /** The Version a class's files sit in: its holder's latest or — a Package unit — the latest of its NAMESPACE folder (eamd-ucp rule 2). */
  private homeOf(name: string, owner: string): UcpComponent {
    const model = this.models.get(name);
    const holder = model === undefined ? owner : this.heldBy(model);
    return holder === '' ? Version.latest(this.parentOf(name)) : this.versionOf(holder);
  }

  /** The qualified name of the component FOLDER a class's files sit in (oopPO P5 Q1=A): the parent of homeOf()'s Version — the class's owner key, one derivation, no branch. */
  homeComponentOf(name: string): string {
    const owner = this.owners.get(name);
    if (owner === undefined) throw new Error(`M1Layout: '${name}' is not a catalogued class — no home is guessed for it`);
    const home = this.homeOf(name, owner).parent;
    if (!(home instanceof UcpComponent)) throw new Error(`M1Layout: the home Version of '${name}' sits in no component folder`);
    return home.qualifiedName;
  }

  /**
   * The Folder of a unit that is NOT a catalogued class but still belongs to the Package (the OOSH target's parsed
   * scripts): the Package's own `latest/src/<dir>/EAM/<layer>`, the layer derived from the unit's model (rule 5).
   */
  packageUnitFolder(model: ClassModel, directory: string): UcpComponent {
    return this.unitFolder(this.version, directory, this.layerOf(model));
  }

  /** A folder of the Package's own `latest` that is not a class unit (the package diagrams, the M0 sample). */
  packageFolder(...segments: string[]): UcpComponent {
    return this.descend(this.version, segments);
  }

  /** A COMPONENT's own `latest/<segments>` (U3 ruling 4: `<Component>/latest/src/puml`) — the Package answers its own Version. */
  componentFolder(name: string, ...segments: string[]): UcpComponent {
    return this.descend(this.versionOf(name), segments); // the own latest of a COMPONENT (U3: <Component>/latest/src/puml); the Package answers its own Version
  }

  /** One structural folder per segment, each under the last — check-before-create all the way down. */
  private descend(folder: UcpComponent, segments: string[]): UcpComponent {
    const [first, ...rest] = segments;
    return first === undefined ? folder : this.descend(this.plain(folder, first), rest);
  }

  /** Every Folder in the tree, root first — the layout's own inventory. */
  folders(): UcpComponent[] {
    return this.root === undefined ? [] : this.collect(this.root, []);
  }

  /** Root first: a Folder, then every Folder below it. */
  private collect(f: UcpComponent, all: UcpComponent[]): UcpComponent[] {
    all.push(f);
    for (const child of f.children) if (child instanceof UcpComponent) this.collect(child, all);
    return all;
  }

  /**
   * The import specifier from the file of class `from` to the file `file` of class `to`, both in language
   * `directory`: the relative walk between the two Folders' BREADCRUMBS (rule 8) — `./X.js`, `../../layer3/X.js`, …
   */
  specifier(from: string, to: string, directory: string, file: string): string {
    return this.walk(this.classFolder(from, directory).breadcrumb, this.classFolder(to, directory).breadcrumb, file);
  }

  /**
   * The import prefix of class `name`'s model source: the walk from the `model/` folder of its owner's latest (spec 12
   * rule 4) to the TypeScript folder of the model types (ClassModel's) — `ClassModel.toDefinition(prefix)` (plan d729ecd I4).
   */
  definitionPrefix(name: string): string {
    return this.walk(this.definitionFolder(name).breadcrumb, this.classFolder('ClassModel', 'ts').breadcrumb, '');
  }

  /** The `model/` folder holding class `name`'s model source: its owner's latest (spec 12 rule 4). */
  definitionFolder(name: string): UcpComponent {
    const owner = this.owners.get(name);
    if (owner === undefined) throw new Error(`M1Layout: '${name}' is not a catalogued class — no model folder is guessed for it`);
    return this.plain(this.homeOf(name, owner), 'model');
  }

  /**
   * The STORE-OUTPUT folder of a class: below its model folder, where the store writes its derived part links (S4b layout B).
   * ONE owner of that folder name (oopPO F2 ruling A); everything else derives it from here.
   */
  storeOutputFolder(name: string): UcpComponent {
    return this.plain(this.definitionFolder(name), 'scenarios');
  }

  /** The relative walk between two BREADCRUMBS (rule 8), then `file`: `./X.js`, `../../layer3/X.js`, … */
  private walk(a: { name: string }[], b: { name: string }[], file: string): string {
    let common = 0;
    while (common < a.length && common < b.length && a[common] === b[common]) common += 1;
    const up = a.length - common;
    const down = b.slice(common).map((f) => `${f.name}/`).join('');
    return `${up === 0 ? './' : '../'.repeat(up)}${down}${file}`;
  }

  private get version(): Version {
    if (this.latest === undefined) throw new Error('M1Layout: not laid out — call layOut(catalog) first');
    return this.latest;
  }

  private versionOf(owner: string): UcpComponent {
    if (owner === this.packageName) return this.version;
    return Version.latest(this.folderOf(owner));
  }

  /** A component's own folder (beside its versions): where its sub-components hang when it is a Package. */
  private folderOf(owner: string): UcpComponent {
    const component = this.parentOf(owner).children.find((f) => f instanceof UcpComponent && f.name === owner);
    if (!(component instanceof UcpComponent)) throw new Error(`M1Layout: component '${owner}' has no folder — layOut() did not place it`);
    return component;
  }

  private component(name: string): void {
    const model = this.models.get(name);
    const container = model === undefined ? '' : this.containerOf(model);
    if (container !== '' && !this.parentOf(container).children.some((f) => f instanceof UcpComponent && f.name === container)) this.component(container);
    if (this.parentOf(name).children.some((f) => f instanceof UcpComponent && f.name === name)) return;
    const ctor = M1Layout.components.get(name) ?? (this.standIn ? DefaultFolder : undefined);
    if (ctor === undefined) throw new Error(`M1Layout: component '${name}' is not loaded — await M1Layout.load(catalog) before layOut()`);
    const folder = new ctor().init({
      name: name,
    });
    this.parentOf(name).add(folder);
    Version.latest(folder);
  }

  /** `<version>/src/<dir>/EAM/<layer>` — the ONE place the unit path shape is built (spec/eamd-ucp.md layout). */
  private unitFolder(version: UcpComponent, directory: string, layer: string): UcpComponent {
    return this.plain(this.plain(this.plain(this.plain(version, 'src'), directory), 'EAM'), layer);
  }

  /** A plain structural folder under `parent` — check-before-create, so asking twice answers the same Folder. */
  private plain(parent: UcpComponent, name: string): UcpComponent {
    const existing = parent.children.find((f) => f instanceof UcpComponent && f.name === name);
    if (existing instanceof UcpComponent) return existing;
    const created = new DefaultFolder().init({
      name: name,
    });
    parent.add(created);
    return created;
  }

  /**
   * The namespace a unit's home DERIVES to (I5, oopPO rulings A + 1): a model a component OWNS (rule 4 b) — its holder's;
   * a shared unit — the Package rule 6 picks over ALL its users, plus the unit's own segments below its old Package (rule 2).
   */
  derivedNamespace(c: ClassModel): string {
    const holder = this.heldBy(c);
    if (holder !== '') return this.models.get(holder)?.namespace ?? '';
    const segments = c.namespace.split('.');
    let i = segments.length - 1;
    while (i > 0 && !this.isPackageSegment(segments[i] ?? '')) i -= 1;
    const owner = this.ownerOf(c);
    const ownedByPackage = owner === this.packageName; // OWNER identity (a name) …
    const base = ownedByPackage ? this.packageQualified : `${this.models.get(owner)?.namespace ?? ''}.${owner}`; // … the namespace ROOT is the qualified name (P2a)
    return [base, ...segments.slice(i + 1)].join('.');
  }

  /** A COMPONENT is a concrete descendant of UcpComponent: an abstract one is a shared base, never an instance folder. */
  isComponent(name: string): boolean {
    const known = this.componentFacts.get(name);
    if (known !== undefined) return known; // memoised by NAME: it reads only generalization facts (superclass chain, abstract, containedBy) — move() changes ONLY the namespace (P6)
    const component = name !== this.packageName && this.models.get(name)?.isAbstract !== true && this.descends(name, 'UcpComponent') && !(this.models.get(name)?.relationships.some((r) => r.kind === 'containedBy' && r.name === '') ?? false);
    this.componentFacts.set(name, component);
    return component;
  }

  /**
   * Where a component's folder hangs (plan standard 5): BESIDE the Package's Version, never inside it (Tron 2026-09-30,
   * eamd-ucp.md rule 4) — under its NAMESPACE declared in the Package (`MOF.M3` → `Web4MDA/MOF/M3/`), or directly in
   * the Package when the namespace is ''. Namespace.declare is check-before-create, so asking again answers the same folder.
   */
  private parentOf(name: string): UcpComponent {
    const model = this.models.get(name);
    if (model === undefined) return this.owningPackage;
    let folder = this.owningPackage;
    const segments = this.segmentsOf(model);
    segments.forEach((segment, i) => {
      if (!this.isComponent(segment)) {
        folder = Namespace.declare(segment, folder);
        return;
      }
      const expected = [this.packageQualified, ...segments.slice(0, i)].join('.');
      const actual = this.models.get(segment)?.namespace ?? '';
      if (actual !== expected) throw new Error(`M1Layout: ${name} is in '${model.namespace}', but component ${segment} is in '${actual}', not '${expected}'`);
      folder = this.folderOf(segment);
    });
    return folder;
  }

  /** The Package folder the layout was laid out for: its Versions AND its sub-components are its children. */
  private get owningPackage(): UcpComponent {
    if (this.pkg === undefined) throw new Error('M1Layout: not laid out — call layOut(catalog) first');
    return this.pkg;
  }

  private boundModel(name: string): string {
    let env = new Map();
    for (let c = this.models.get(name); c !== undefined; c = this.models.get(this.bare(c.superclass))) {
      const bound = c.typeArguments['UcpComponent']?.[0];
      if (bound !== undefined) return env.get(bound) ?? bound;
      const args = (c.typeArguments[this.bare(c.superclass)] ?? []).map((a) => env.get(a) ?? a);
      const next = new Map();
      (this.models.get(this.bare(c.superclass))?.typeParameters ?? []).forEach((p, i) => next.set(p.split(' ')[0] ?? p, args[i] ?? ''));
      env = next;
    }
    return '';
  }

  /**
   * eamd-ucp rule 4 / component-model rule 4 (oopPO ruling (b), 2026-10-05): a component OWNS its RESOLVED model only when it
   * is that model's SOLE user — a shared core model (ClassModel, …) stays a Package unit by rule 6 even when a component binds it.
   */
  private ownsModel(component: string, model: string): boolean {
    const users = this.users?.get(model) ?? [];
    return this.boundModel(component) === model && users.length === 1 && users[0] === component;
  }

  /** Whether `ancestor` is on the superclass chain of `name` (walked through the catalog's own generalizations). */
  private descends(name: string, ancestor: string): boolean {
    const seen = new Set(['']); // typed by its element; '' is never a superclass (the loop stops on it)
    for (let s = this.bare(this.models.get(name)?.superclass ?? ''); s !== '' && !seen.has(s); s = this.bare(this.models.get(s)?.superclass ?? '')) {
      if (s === ancestor) return true;
      seen.add(s);
    }
    return false;
  }

  private realises(name: string, iface: string): boolean {
    for (let c = this.models.get(name); c !== undefined; c = this.models.get(this.bare(c.superclass))) {
      if (c.interfaces.map((i) => this.bare(i)).includes(iface)) return true;
    }
    return false;
  }

  private bare(type: string): string {
    return type.replace(/<.*$/, '');
  }
}

M1Layout.start();
