import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/thinglish.ts/EAM/layer2/InternetProfile.class.js';
import { Mof } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/Mof.class.js';
import { NodeJSFile } from '../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/NodeJSFile.class.js';
import { NodeJSFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/NodeJSFolder.class.js';
import { UcpUnit } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpUnit.class.js';
import { Ior } from '../../../../../../Ior/latest/src/thinglish.ts/EAM/layer2/Ior.class.js';
import { ScenarioIndexModel } from '../layer3/ScenarioIndexModel.class.js';
import type { DefaultFile } from '../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/DefaultFile.class.js';
import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/DefaultFolder.class.js';
import { ScenarioUnit } from '../../../../../../ScenarioUnit/latest/src/thinglish.ts/EAM/layer2/ScenarioUnit.class.js';
import { SpecIteration } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/SpecIteration.class.js';
import type { Init } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { Model } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';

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

  get storeOutput(): string {
    const m = this.model;
    return m instanceof ScenarioIndexModel ? m.storeOutput : '';
  }

  scenariosOf(unit: Model): string {
    const key = String(Reflect.get(unit, 'component') ?? '');
    if (key === '') return '';
    const pkg = key.split('.')[0] ?? '';
    const parent = this.packages.get(pkg);
    if (parent === undefined) throw new Error(`ScenarioIndex: package '${pkg}' of ${unit.constructor.name} '${String(Reflect.get(unit, 'name') ?? '')}' was not located — locate() runs before any part link is derived`);
    if (this.storeOutput === '') throw new Error(`ScenarioIndex: no store-output folder was injected (M1Catalog.liveIndex passes it from M1Layout.storeOutputFolder) — the part links of ${unit.constructor.name} '${String(Reflect.get(unit, 'name') ?? '')}' are refused, never guessed (oopPO F2)`);
    return `${parent}/${key.split('.').join('/')}/${this.storeOutput}`;
  }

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

  private iorOf(model: Model): string {
    const profile = this.profile;
    if (profile === undefined) throw new Error('ScenarioIndex.put: the store has no profile (rule 8)');
    const component = Mof.incorporating(model.constructor); // rulings 3 + 4: a stored model is typed by the ONE component INCORPORATING it, never by itself
    const type = Mof.of(component).classModel;
    if (type === undefined) throw new Error(`ScenarioIndex.put: ${String(Reflect.get(component, 'name') ?? '')} (incorporating ${model.constructor.name}) has no ClassModel attached (rule 8)`);
    return type.instanceIor(profile.address, model.uuid); // the MODEL's uuid: identity and Index file names unchanged (ruling 3)
  }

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

  private ior(text: string) {
    return Ior.parse(text); // a TYPED reference to the Ior class (no import cycle: nothing in Ior's chain imports ScenarioIndex) — beats any name lookup (oopPO, P2a Q2)
  }

  async has(uuid: string): Promise<boolean> {
    return this.fileOf(uuid).exists();
  }

  private shardOf(uuid: string): DefaultFolder {
    return this.descend(this, this.pathOf(uuid).split('/').slice(0, -1));
  }

  private async putModel(unit: Model): Promise<this> {
    await this.locate([unit]);
    await this.storeModel(unit, '', this.partLinksOf(unit));
    return this;
  }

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

  private typePathOf(unit: Model): string {
    return ScenarioUnit.from({ ior: this.iorOf(unit), model: { uuid: unit.uuid, name: Reflect.get(unit, 'name') ?? '' }, ownerIor: '' }).typePath;
  }

  private partLinksOf(unit: Model): Map<string, string> {
    const links = new Map();
    const root = this.scenariosOf(unit);
    if (root !== '') this.partLinksBelow(unit, [], `${root}/${this.segmentOf(unit)}`, new Map(), links);
    return links;
  }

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

  private segmentOf(unit: Model): string {
    const name = String(Reflect.get(unit, 'name') ?? '').split('/').join('_').split(' ').join('_');
    return name === '' ? unit.uuid : name;
  }

  private partFile(path: string): NodeJSFile {
    const file = this.homeFile(path);
    if (file instanceof NodeJSFile) return file;
    throw new Error(`ScenarioIndex: '${path}' is a ${file.constructor.name}, not a NodeJSFile — a (b) link is written through the file unit`);
  }

  private get homeRoot(): NodeJSFolder {
    const at = this.path.lastIndexOf('EAMD.ucp/');
    return this.root(at <= 0 ? '.' : this.path.slice(0, at - 1));
  }

  private homeFile(path: string): DefaultFile {
    const segments = path.split('/');
    const name = segments.pop() ?? '';
    return this.descend(this.homeRoot, segments).file(name);
  }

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

  private async removeLink(file: DefaultFile): Promise<DefaultFile> {
    if (!(file instanceof NodeJSFile) || !(await file.isLink())) throw new Error(`ScenarioIndex.prune: '${file.path}' is not a link — only links live in the store-output folder; refusing to delete it`);
    return file.remove();
  }

  private unitsOf(unit: Model): Model[] {
    const all = [unit];
    for (const end of Object.keys(Reflect.get(unit.constructor, 'partEnds') ?? {})) {
      const members = Reflect.get(unit, end);
      if (Array.isArray(members)) for (const part of members) all.push(...this.unitsOf(part));
    }
    return all;
  }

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

  private async filesUnder(folder: DefaultFolder): Promise<DefaultFile[]> {
    if (!(await folder.exists())) return [];
    const files = [];
    for (const entry of await folder.list()) {
      if (entry instanceof DefaultFolder) files.push(...(await this.filesUnder(entry)));
      else files.push(entry);
    }
    return files;
  }

  private isUnitFile(file: DefaultFile): boolean {
    return file.path.endsWith('.scenario.json');
  }

  private get scenarioRoot(): NodeJSFolder {
    return this.root(this.path.includes('/') ? this.path.slice(0, this.path.lastIndexOf('/')) : '.');
  }

  private root(name: string): NodeJSFolder {
    const held = this.roots.get(name);
    if (held !== undefined) return held;
    const created = new NodeJSFolder().init({
      name: name,
    });
    this.roots.set(name, created);
    return created;
  }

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
