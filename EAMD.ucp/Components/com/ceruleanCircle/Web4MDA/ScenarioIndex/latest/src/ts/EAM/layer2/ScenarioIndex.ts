import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { Mof } from '../../../../../../latest/src/ts/EAM/layer2/Mof.js';
import { NodeJSFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/NodeJSFile.js';
import { NodeJSFolder } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';
import { UcpUnit } from '../../../../../../latest/src/ts/EAM/layer2/UcpUnit.js';
import { Ior } from '../../../../../../Ior/latest/src/ts/EAM/layer2/Ior.js';
import { ScenarioIndexModel } from '../layer3/ScenarioIndexModel.js';
import type { DefaultFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { ScenarioUnit } from '../../../../../../ScenarioUnit/latest/src/ts/EAM/layer2/ScenarioUnit.js';
import { SpecIteration } from '../../../../../../latest/src/ts/EAM/layer2/SpecIteration.js';
import type { Init } from '../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { Model } from '../../../../../../latest/src/ts/EAM/layer3/Model.js';

export class ScenarioIndex extends DefaultFolder {
  private roots: Map<string, NodeJSFolder> = new Map();
  private packages: Map<string, string> = new Map();
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.ScenarioIndex';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ScenarioIndexModel] };
  }

  override init(model?: (Omit<Init<ScenarioIndexModel>, 'profile'> & { profile?: InternetProfile | undefined }) | ScenarioIndexModel): this {
    return super.init(model); // typed JSON init { name, profile? } (oopPO R7a): profile is OPTIONAL because the MODEL defaults it (the initializer of ScenarioIndexModel.profile)
  }

  get profile(): InternetProfile | undefined {
    const m = this.model;
    return m instanceof ScenarioIndexModel ? m.profile : undefined;
  }

  /** The store-output folder of a component, relative to the component folder — INJECTED through the model by the layout's owner (oopPO F2: the index cannot import the layout). Empty = not injected. */
  get storeOutput(): string {
    const m = this.model;
    return m instanceof ScenarioIndexModel ? m.storeOutput : '';
  }

  /**
   * S4b projection (b): a class unit's `<Component>/latest/model/scenarios` root, repo-relative — from the unit's OWN data
   * (oopExpert C2): its `component` key (`Web4MDA.MOF.M1.M1Catalog`, a NAME) joined by '/' below the folder holding its
   * package (located once, `locate`). '' = the unit carries no component key — no projection.
   */
  scenariosOf(unit: Model): string {
    const key = String(Reflect.get(unit, 'component') ?? '');
    if (key === '') return '';
    const pkg = key.split('.')[0] ?? '';
    const parent = this.packages.get(pkg);
    if (parent === undefined) throw new Error(`ScenarioIndex: package '${pkg}' of ${unit.constructor.name} '${String(Reflect.get(unit, 'name') ?? '')}' was not located — locate() runs before any part link is derived`);
    if (this.storeOutput === '') throw new Error(`ScenarioIndex: no store-output folder was injected (M1Catalog.liveIndex passes it from M1Layout.storeOutputFolder) — the part links of ${unit.constructor.name} '${String(Reflect.get(unit, 'name') ?? '')}' are refused, never guessed (oopPO F2)`);
    return `${parent}/${key.split('.').join('/')}/${this.storeOutput}`;
  }

  /**
   * INTERIM root (oopExpert ruling, follow-up = the package DOMAIN on the package's model): the repo-relative folder
   * holding each package the units' component keys name — found ONCE under `EAMD.ucp/Components`, shallowest depth
   * first, never inside a version folder (`latest`); refuses a package found 0 or more than once at that depth, by name.
   */
  private async locate(units: Model[]): Promise<void> {
    for (const unit of units) {
      const pkg = String(Reflect.get(unit, 'component') ?? '').split('.')[0] ?? '';
      if (pkg === '' || this.packages.has(pkg)) continue;
      let level = [['EAMD.ucp', 'Components']];
      let hits = level.slice(0, 0);
      while (level.length > 0 && hits.length === 0) {
        const next = level.slice(0, 0);
        for (const segments of level) {
          const folder = this.descend(this.homeRoot, segments);
          if (!(await folder.exists())) continue; // an absent EAMD.ucp/Components finds 0 — the named refusal fires, never an ENOENT
          for (const entry of await folder.list()) {
            const name = entry.path.split('/').pop() ?? '';
            if (!(entry instanceof DefaultFolder) || name === 'latest') continue;
            if (name === pkg) hits.push(segments);
            else next.push([...segments, name]);
          }
        }
        level = next;
      }
      if (hits.length !== 1) throw new Error(`ScenarioIndex: package '${pkg}' found ${hits.length} times under EAMD.ucp/Components at its shallowest depth${hits.length === 0 ? '' : ` (${hits.map((h) => h.join('/')).join(', ')})`} — its folder must be unique`);
      this.packages.set(pkg, (hits[0] ?? []).join('/'));
    }
  }

  pathOf(uuid: string): string {
    return `${[...uuid.slice(0, 5)].join('/')}/${uuid}.scenario.json`;
  }

  async put(unit: UcpUnit | Model): Promise<this> {
    if (unit.uuid === '') throw new Error(`ScenarioIndex.put: ${unit.constructor.name} has no uuid — not initialized`);
    const shard = this.shardOf(unit.uuid);
    await shard.create();
    if (!(unit instanceof UcpUnit)) return this.putModel(unit);
    const stored = { ior: String(unit.ownIor), model: unit.unit, ownerIor: '' };
    await shard.file(`${unit.uuid}.scenario.json`).write(JSON.stringify(stored, null, 2)); // the scenario-unit JSON form: references BY REFERENCE (model-json.md Storage form)
    return this;
  }

  async get(uuid: string): Promise<UcpUnit> {
    const file = this.fileOf(uuid);
    if (!(await file.exists())) throw new Error(`ScenarioIndex.get: no unit '${uuid}' in the store (${file.path})`);
    const stored = JSON.parse(await file.read());
    const ior = this.ior(String(stored.ior));
    if (!ior.isTyped) throw new Error(`ScenarioIndex.get: the stored IOR of '${uuid}' is untyped (ior.md rule 4) — its class is never guessed`);
    const key = Mof.key(ior.typeId?.namespace?.path ?? '', ior.typeId?.name ?? '');
    const type = Mof.loadedClass(key);
    if (Model.isModelClass(type)) throw new Error(`ScenarioIndex.get: the stored IOR of '${uuid}' names the MODEL '${key}', not the component incorporating it — a legacy model-typed IOR is refused by name, never re-typed (ior.md rule 9, plan 2026-10-11 ruling 6)`);
    if (!UcpUnit.isUnitClass(type)) throw new Error(`ScenarioIndex.get: '${key}' is not a loaded unit class (ior.md rule 9) — never a fallback to a declared class`);
    const modelClass = Mof.of(type).modelClass;
    return new type().init(modelClass === undefined ? stored.model : await this.modelOf(modelClass, stored.model)); // ruling 5: the COMPONENT the IOR names, rehydrated around its model (parts EAGER)
  }

  /** The IOR of a stored Model (plan 2026-10-11 rulings 3 + 4, P4; ruling D STRUCK): the rule-8 form, asked of the ClassModel of the ONE component INCORPORATING it (Mof.incorporating), with this store's profile and the MODEL's own uuid. */
  private iorOf(model: Model): string {
    const profile = this.profile;
    if (profile === undefined) throw new Error('ScenarioIndex.put: the store has no profile (rule 8)');
    const component = Mof.incorporating(model.constructor); // rulings 3 + 4: a stored model is typed by the ONE component INCORPORATING it, never by itself
    const type = Mof.of(component).classModel;
    if (type === undefined) throw new Error(`ScenarioIndex.put: ${String(Reflect.get(component, 'name') ?? '')} (incorporating ${model.constructor.name}) has no ClassModel attached (rule 8)`);
    return type.instanceIor(profile.address, model.uuid); // the MODEL's uuid: identity and Index file names unchanged (ruling 3)
  }

  /** A stored Model rebuilt from its OWN JSON (the store's links/copies are not model fields), every part IOR resolved EAGERLY to its component and held as that component's model (.unit) — P4 ruling 5. */
  private async modelOf(type: new () => Model, stored: unknown): Promise<Model> {
    const { links: _links, copies: _copies, ...model } = Object(stored);
    for (const end of Object.keys(Reflect.get(type, 'partEnds') ?? {})) {
      if (!Array.isArray(model[end])) continue;
      const parts = [];
      for (const text of model[end]) parts.push((await this.get(this.ior(String(text)).objectKey?.toString() ?? '')).unit); // ruling 5: EAGER — every part IOR back into its COMPONENT, whose model the owner's part end holds
      model[end] = parts;
    }
    return new type().init(model);
  }

  /** The ONE parse of a stored IOR text — through the registry: Ior is a component, a static import would be a cycle. */
  private ior(text: string) {
    return Ior.parse(text); // a TYPED reference to the Ior class (no import cycle: nothing in Ior's chain imports ScenarioIndex) — beats any name lookup (oopPO, P2a Q2)
  }

  async has(uuid: string): Promise<boolean> {
    return this.fileOf(uuid).exists();
  }

  private shardOf(uuid: string): DefaultFolder {
    return this.descend(this, this.pathOf(uuid).split('/').slice(0, -1));
  }

  /** ruling D + R7b: a Model is stored AS ITSELF, linked under its unit's typePath, which its links record. */
  private async putModel(unit: Model): Promise<this> {
    await this.locate([unit]);
    await this.storeModel(unit, '', this.partLinksOf(unit));
    return this;
  }

  /** Rule C (subscenarios by IOR, S3): a Model is stored AS UNITS — every part FIRST, each its own unit with ownerIor = this unit's IOR; the owner keeps the parts' IOR strings. */
  private async storeModel(unit: Model, ownerIor: string, partLinks: Map<string, string>): Promise<string> {
    const ior = this.iorOf(unit);
    const model = { ...unit.toJSON() };
    for (const end of Object.keys(Reflect.get(unit.constructor, 'partEnds') ?? {})) {
      const members = Reflect.get(unit, end);
      if (!Array.isArray(members)) continue;
      const iors = [];
      for (const part of members) iors.push(await this.storeModel(part, ior, partLinks)); // parts FIRST: an owner never names an IOR that is not stored
      Reflect.set(model, end, iors);
    }
    await this.shardOf(unit.uuid).create();
    const file = this.fileOf(unit.uuid);
    const typePath = this.typePathOf(unit); // EVERY unit, class or part (S4 projection a) — the same derivation prune() keeps
    await this.typeFile(typePath).link(file.path);
    const partLink = partLinks.get(unit.uuid); // S4b projection (b): a PART also lives in its owning component's latest/model/scenarios
    if (partLink !== undefined) {
      const entry = this.partFile(partLink);
      try {
        await entry.link(file.path);
      } catch (refused) {
        if (!(await entry.isLink())) throw refused; // a regular file here is refused by name, never replaced
        await entry.remove(); // a STALE derived link is STORE OUTPUT (R1): replaced, never a source
        await entry.link(file.path);
      }
    }
    const links = partLink === undefined ? [typePath] : [typePath, partLink]; // a class: 1 link, a part: 2 (scenario.md)
    await file.write(JSON.stringify({ ior: ior, model: { ...model, links: links, copies: [] }, ownerIor: ownerIor }, null, 2)); // ruling D: the Model AS ITSELF; parts BY REFERENCE
    return ior;
  }

  /** The ONE derivation of a unit's type path (S4 projection a): its ScenarioUnit from IOR + name only — storeModel() links it, prune() keeps it. */
  private typePathOf(unit: Model): string {
    return ScenarioUnit.from({ ior: this.iorOf(unit), model: { uuid: unit.uuid, name: Reflect.get(unit, 'name') ?? '' }, ownerIor: '' }).typePath;
  }

  /**
   * S4b projection (b) — the ONE derivation of a class's part links: part uuid -> repo-relative
   * `<root>/<Class>/<PartType>/<partPath>.scenario.json` (`partPath` = the owner chain inside the class, dotted). Refuses a
   * collision on the case-folded SANITIZED key inside one `<Class>/<PartType>` folder, naming both parts (a macOS peer would
   * silently merge them — unrepresentable, not just gated). storeModel() links them; prune() keeps exactly them.
   */
  private partLinksOf(unit: Model): Map<string, string> {
    const links = new Map();
    const root = this.scenariosOf(unit);
    if (root !== '') this.partLinksBelow(unit, [], `${root}/${this.segmentOf(unit)}`, new Map(), links);
    return links;
  }

  /** partLinksOf()'s walk: every part below `holder` (owner chain `chain`) into `links`, refusing a case-folded collision of its SANITIZED key under `folder`. */
  private partLinksBelow(holder: Model, chain: string[], folder: string, seen: Map<string, Model>, links: Map<string, string>): void {
    for (const end of Object.keys(Reflect.get(holder.constructor, 'partEnds') ?? {})) {
      const members = Reflect.get(holder, end);
      if (!Array.isArray(members)) continue;
      for (const part of members) {
        const path = [...chain, this.segmentOf(part)];
        const key = `${String(Reflect.get(Mof.incorporating(part.constructor), 'name') ?? '')}/${path.join('.')}`; // <PartType> = the INCORPORATING component (plan 2026-10-11 'S4 (b)' effect): the SAME fact the part's IOR type names
        const other = seen.get(key.toLowerCase());
        if (other !== undefined) throw new Error(`ScenarioIndex.put: ${folder}/${key} collides (case-folded, after '/' and space -> '_') with ${other.constructor.name} '${String(Reflect.get(other, 'name') ?? '')}' ${other.uuid} — part '${String(Reflect.get(part, 'name') ?? '')}' ${part.uuid}: two parts would share one link`);
        seen.set(key.toLowerCase(), part);
        links.set(part.uuid, `${folder}/${key}.scenario.json`);
        this.partLinksBelow(part, path, folder, seen, links);
      }
    }
  }

  /** One link-name segment (scenario.md): '/' and space -> '_'; an empty name -> the unit's uuid, the chain kept (oopExpert (i)). */
  private segmentOf(unit: Model): string {
    const name = String(Reflect.get(unit, 'name') ?? '').split('/').join('_').split(' ').join('_');
    return name === '' ? unit.uuid : name;
  }

  /** The (b) link entry of a repo-relative part path — a NodeJSFile, which owns isLink(), remove() and link(). */
  private partFile(path: string): NodeJSFile {
    const file = this.homeFile(path);
    if (file instanceof NodeJSFile) return file;
    throw new Error(`ScenarioIndex: '${path}' is a ${file.constructor.name}, not a NodeJSFile — a (b) link is written through the file unit`);
  }

  /** The repository root this store hangs in — the folder holding `EAMD.ucp/` (a scratch store's home, or '.'): (b) links are repo-relative below it. */
  private get homeRoot(): NodeJSFolder {
    const at = this.path.lastIndexOf('EAMD.ucp/');
    return this.root(at <= 0 ? '.' : this.path.slice(0, at - 1));
  }

  /** The entry of a repo-relative path, rooted where this store is rooted. */
  private homeFile(path: string): DefaultFile {
    const segments = path.split('/');
    const name = segments.pop() ?? '';
    return this.descend(this.homeRoot, segments).file(name);
  }

  /**
   * EVERY `<Component>/latest/model/scenarios` below a folder (oopExpert (ii)): a vanished component's links are found too.
   * The walk descends package folders only — inside a version (`latest`) it looks at `model/scenarios` and nothing else.
   */
  private async scenarioRootsUnder(folder: DefaultFolder): Promise<DefaultFolder[]> {
    const [version, ...below] = this.storeOutput.split('/');
    if (version === undefined || version === '' || below.length === 0) throw new Error('ScenarioIndex: no store-output folder was injected — nothing below a version folder is guessed to be store output (oopPO F2)');
    if (!(await folder.exists())) return [];
    const roots = [];
    for (const entry of await folder.list()) {
      if (!(entry instanceof DefaultFolder)) continue;
      if (entry.path.split('/').pop() !== version) roots.push(...(await this.scenarioRootsUnder(entry)));
      else {
        const output = below.reduce((f, s) => f.folder(s), entry);
        if (await output.exists()) roots.push(output);
      }
    }
    return roots;
  }

  /** Removes a (b) link — and ONLY a link: a regular file under latest/model/scenarios is refused by name, never deleted. */
  private async removeLink(file: DefaultFile): Promise<DefaultFile> {
    if (!(file instanceof NodeJSFile) || !(await file.isLink())) throw new Error(`ScenarioIndex.prune: '${file.path}' is not a link — only links live in the store-output folder; refusing to delete it`);
    return file.remove();
  }

  /** A model and every part below it (its class's derived partEnds, recursively) — exactly the units storeModel() writes for it. */
  private unitsOf(unit: Model): Model[] {
    const all = [unit];
    for (const end of Object.keys(Reflect.get(unit.constructor, 'partEnds') ?? {})) {
      const members = Reflect.get(unit, end);
      if (Array.isArray(members)) for (const part of members) all.push(...this.unitsOf(part));
    }
    return all;
  }

  /** O3: the store EQUALS the derivation — removes every Index unit and type/ link the given models (and parts) do not derive; answers the removed paths. */
  async prune(units: Model[]): Promise<string[]> {
    await this.locate(units);
    const keep = units.flatMap((u) => this.unitsOf(u));
    const files = new Set(keep.map((u) => this.fileOf(u.uuid).path));
    const links = new Set(keep.map((u) => this.typeFile(this.typePathOf(u)).path));
    const partLinks = new Set(units.flatMap((u) => [...this.partLinksOf(u).values()].map((p) => this.homeFile(p).path))); // S4b (b): the SAME derivation storeModel() links
    const index = new NodeJSFolder().init({
      name: this.path,
    });
    const removed = [];
    for (const file of await this.filesUnder(index)) if (this.isUnitFile(file) && !files.has(file.path)) removed.push((await file.remove()).path);
    for (const file of await this.filesUnder(this.scenarioRoot.folder('type'))) if (this.isUnitFile(file) && !links.has(file.path)) removed.push((await file.remove()).path);
    for (const root of await this.scenarioRootsUnder(this.homeRoot.folder('EAMD.ucp').folder('Components'))) {
      for (const file of await this.filesUnder(root)) if (this.isUnitFile(file) && !partLinks.has(file.path)) removed.push((await this.removeLink(file)).path);
    }
    return removed;
  }

  /** Every file below a folder, depth first (a link counts as a file); none when the folder does not exist. */
  private async filesUnder(folder: DefaultFolder): Promise<DefaultFile[]> {
    if (!(await folder.exists())) return [];
    const files = [];
    for (const entry of await folder.list()) {
      if (entry instanceof DefaultFolder) files.push(...(await this.filesUnder(entry)));
      else files.push(entry);
    }
    return files;
  }

  /** Whether a file is store content — a scenario unit or a type link (*.scenario.json); a .gitkeep is never pruned. */
  private isUnitFile(file: DefaultFile): boolean {
    return file.path.endsWith('.scenario.json');
  }

  /** The Scenario root this store hangs in — its parent: Index/ and type/ are siblings there (scenario.md layout). */
  private get scenarioRoot(): NodeJSFolder {
    return this.root(this.path.includes('/') ? this.path.slice(0, this.path.lastIndexOf('/')) : '.');
  }

  /** The held folder unit of a root path — created ONCE per path, so `folder()`'s own held children are reused by every link below it (S4b N1: a fresh root per link rebuilt ~15 segment folders per link). */
  private root(name: string): NodeJSFolder {
    const held = this.roots.get(name);
    if (held !== undefined) return held;
    const created = new NodeJSFolder().init({
      name: name,
    });
    this.roots.set(name, created);
    return created;
  }

  /** The type-folder entry of a type path, rooted where this store is rooted. */
  private typeFile(typePath: string): DefaultFile {
    const segments = typePath.split('/').slice(2); // below EAMD.ucp/Scenario/ — the root this store's parent already is
    const name = segments.pop() ?? '';
    return this.descend(this.scenarioRoot, segments).file(name);
  }

  private descend(folder: DefaultFolder, segments: string[]): DefaultFolder {
    const [first, ...rest] = segments;
    return first === undefined ? folder : this.descend(folder.folder(first), rest);
  }

  private fileOf(uuid: string): DefaultFile {
    return this.shardOf(uuid).file(`${uuid}.scenario.json`);
  }

  protected override get fileKind(): new () => DefaultFile {
    return NodeJSFile; // the store reads and writes THROUGH the file units (spec/scenario.md: never node:fs directly)
  }

  protected override get folderKind(): new () => DefaultFolder {
    return NodeJSFolder;
  }

  override async remove(uuid: string = ''): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.remove');
  }

  override async list(): Promise<Array<DefaultFile | DefaultFolder>> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.list');
  }

  async link(unit: ScenarioUnit, path: string): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.link');
  }

  async unlink(path: string): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.unlink');
  }

  async copy(unit: ScenarioUnit, target: string): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.copy');
  }

  async sync(unit: ScenarioUnit): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.sync');
  }

  async unitFor(file: DefaultFile): Promise<ScenarioUnit> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.unitFor');
  }
}

ScenarioIndex.start();
