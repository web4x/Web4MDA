import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/thinglish.ts/EAM/layer2/InternetProfile.class.js';
import { Mof } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/Mof.class.js';
import { NodeJSFile } from '../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/NodeJSFile.class.js';
import { NodeJSFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/NodeJSFolder.class.js';
import { UcpUnit } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpUnit.class.js';
import { ScenarioIndexModel } from '../layer3/ScenarioIndexModel.class.js';
import type { DefaultFile } from '../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/DefaultFile.class.js';
import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/DefaultFolder.class.js';
import { ScenarioUnit } from '../../../../../../ScenarioUnit/latest/src/thinglish.ts/EAM/layer2/ScenarioUnit.class.js';
import { SpecIteration } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/SpecIteration.class.js';
import type { Init } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { Model } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';

export class ScenarioIndex extends DefaultFolder {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'Web4MDA';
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

  async get(uuid: string): Promise<UcpUnit | Model> {
    const file = this.fileOf(uuid);
    if (!(await file.exists())) throw new Error(`ScenarioIndex.get: no unit '${uuid}' in the store (${file.path})`);
    const stored = JSON.parse(await file.read());
    const ior = this.ior(String(stored.ior));
    if (!ior.isTyped) throw new Error(`ScenarioIndex.get: the stored IOR of '${uuid}' is untyped (ior.md rule 4) — its class is never guessed`);
    const key = Mof.key(ior.typeId?.namespace?.path ?? '', ior.typeId?.name ?? '');
    const type = Mof.loadedClass(key);
    if (Model.isModelClass(type)) return this.modelOf(type, stored.model); // ruling D: a Model class named by the IOR (rule 9 admits it)
    if (!UcpUnit.isUnitClass(type)) throw new Error(`ScenarioIndex.get: '${key}' is not a loaded unit class (ior.md rule 9) — never a fallback to a declared class`);
    return new type().init(stored.model);
  }

  private iorOf(model: Model): string {
    const profile = this.profile;
    if (profile === undefined) throw new Error('ScenarioIndex.put: the store has no profile (rule 8)');
    const type = Mof.of(model.constructor).classModel;
    if (type === undefined) throw new Error(`ScenarioIndex.put: ${model.constructor.name} has no ClassModel attached (rule 8)`);
    return type.instanceIor(profile.address, model.uuid);
  }

  private async modelOf(type: new () => Model, stored: unknown): Promise<Model> {
    const { links: _links, copies: _copies, ...model } = Object(stored);
    for (const end of Object.keys(Reflect.get(type, 'partEnds') ?? {})) {
      if (!Array.isArray(model[end])) continue;
      const parts = [];
      for (const text of model[end]) parts.push(await this.get(this.ior(String(text)).objectKey?.toString() ?? '')); // ruling 5: EAGER — every part IOR back into its typed instance
      model[end] = parts;
    }
    return new type().init(model);
  }

  private ior(text: string) {
    return Reflect.get(Mof.loadedClass('Web4MDA.Ior') ?? {}, 'parse').call(Mof.loadedClass('Web4MDA.Ior'), text);
  }

  async has(uuid: string): Promise<boolean> {
    return this.fileOf(uuid).exists();
  }

  private shardOf(uuid: string): DefaultFolder {
    return this.descend(this, this.pathOf(uuid).split('/').slice(0, -1));
  }

  private async putModel(unit: Model): Promise<this> {
    await this.storeModel(unit, '');
    return this;
  }

  private async storeModel(unit: Model, ownerIor: string): Promise<string> {
    const ior = this.iorOf(unit);
    const model = { ...unit.toJSON() };
    for (const end of Object.keys(Reflect.get(unit.constructor, 'partEnds') ?? {})) {
      const members = Reflect.get(unit, end);
      if (!Array.isArray(members)) continue;
      const iors = [];
      for (const part of members) iors.push(await this.storeModel(part, ior)); // parts FIRST: an owner never names an IOR that is not stored
      Reflect.set(model, end, iors);
    }
    await this.shardOf(unit.uuid).create();
    const file = this.fileOf(unit.uuid);
    const typePath = this.typePathOf(unit); // EVERY unit, class or part (S4 projection a) — the same derivation prune() keeps
    await this.typeFile(typePath).link(file.path);
    const links = [typePath];
    await file.write(JSON.stringify({ ior: ior, model: { ...model, links: links, copies: [] }, ownerIor: ownerIor }, null, 2)); // ruling D: the Model AS ITSELF; parts BY REFERENCE
    return ior;
  }

  private typePathOf(unit: Model): string {
    return ScenarioUnit.from({ ior: this.iorOf(unit), model: { uuid: unit.uuid, name: Reflect.get(unit, 'name') ?? '' }, ownerIor: '' }).typePath;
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
    const keep = units.flatMap((u) => this.unitsOf(u));
    const files = new Set(keep.map((u) => this.fileOf(u.uuid).path));
    const links = new Set(keep.map((u) => this.typeFile(this.typePathOf(u)).path));
    const index = new NodeJSFolder().init({
      name: this.path,
    });
    const removed = [];
    for (const file of await this.filesUnder(index)) if (this.isUnitFile(file) && !files.has(file.path)) removed.push((await file.remove()).path);
    for (const file of await this.filesUnder(this.scenarioRoot.folder('type'))) if (this.isUnitFile(file) && !links.has(file.path)) removed.push((await file.remove()).path);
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
    const parent = this.path.includes('/') ? this.path.slice(0, this.path.lastIndexOf('/')) : '.';
    return new NodeJSFolder().init({
      name: parent,
    });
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
