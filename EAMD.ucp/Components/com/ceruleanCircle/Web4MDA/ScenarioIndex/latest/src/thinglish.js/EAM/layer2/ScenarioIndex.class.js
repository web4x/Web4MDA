import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/thinglish.js/EAM/layer2/InternetProfile.class.js';
import { Mof } from '../../../../../../latest/src/thinglish.js/EAM/layer2/Mof.class.js';
import { NodeJSFile } from '../../../../../../DefaultFile/latest/src/thinglish.js/EAM/layer2/NodeJSFile.class.js';
import { NodeJSFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.js/EAM/layer2/NodeJSFolder.class.js';
import { UcpUnit } from '../../../../../../latest/src/thinglish.js/EAM/layer2/UcpUnit.class.js';
import { ScenarioIndexModel } from '../layer3/ScenarioIndexModel.class.js';
import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.js/EAM/layer2/DefaultFolder.class.js';
import { ScenarioUnit } from '../../../../../../ScenarioUnit/latest/src/thinglish.js/EAM/layer2/ScenarioUnit.class.js';
import { SpecIteration } from '../../../../../../latest/src/thinglish.js/EAM/layer2/SpecIteration.class.js';
import { Model } from '../../../../../../latest/src/thinglish.js/EAM/layer3/Model.class.js';

export class ScenarioIndex extends DefaultFolder {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }

  static get typeArguments() {
    return { UcpComponent: [ScenarioIndexModel] };
  }

  init(model) {
    return super.init(model); // typed JSON init { name, profile? } (oopPO R7a): profile is OPTIONAL because the MODEL defaults it (the initializer of ScenarioIndexModel.profile)
  }

  get profile() {
    const m = this.model;
    return m instanceof ScenarioIndexModel ? m.profile : undefined;
  }

  pathOf(uuid) {
    return `${[...uuid.slice(0, 5)].join('/')}/${uuid}.scenario.json`;
  }

  async put(unit) {
    if (unit.uuid === '') throw new Error(`ScenarioIndex.put: ${unit.constructor.name} has no uuid — not initialized`);
    const shard = this.shardOf(unit.uuid);
    await shard.create();
    if (!(unit instanceof UcpUnit)) return this.putModel(unit);
    const stored = { ior: String(unit.ownIor), model: unit.unit, ownerIor: '' };
    await shard.file(`${unit.uuid}.scenario.json`).write(JSON.stringify(stored, null, 2)); // the scenario-unit JSON form: references BY REFERENCE (model-json.md Storage form)
    return this;
  }

  async get(uuid) {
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

  iorOf(model) {
    const profile = this.profile;
    if (profile === undefined) throw new Error('ScenarioIndex.put: the store has no profile (rule 8)');
    const type = Mof.of(model.constructor).classModel;
    if (type === undefined) throw new Error(`ScenarioIndex.put: ${model.constructor.name} has no ClassModel attached (rule 8)`);
    return type.instanceIor(profile.address, model.uuid);
  }

  async modelOf(type, stored) {
    const { links: _links, copies: _copies, ...model } = Object(stored);
    for (const end of Object.keys(Reflect.get(type, 'partEnds') ?? {})) {
      if (!Array.isArray(model[end])) continue;
      const parts = [];
      for (const text of model[end]) parts.push(await this.get(this.ior(String(text)).objectKey?.toString() ?? '')); // ruling 5: EAGER — every part IOR back into its typed instance
      model[end] = parts;
    }
    return new type().init(model);
  }

  ior(text) {
    return Reflect.get(Mof.loadedClass('Web4MDA.Ior') ?? {}, 'parse').call(Mof.loadedClass('Web4MDA.Ior'), text);
  }

  async has(uuid) {
    return this.fileOf(uuid).exists();
  }

  shardOf(uuid) {
    return this.descend(this, this.pathOf(uuid).split('/').slice(0, -1));
  }

  async putModel(unit) {
    await this.storeModel(unit, '');
    return this;
  }

  async storeModel(unit, ownerIor) {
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
    const typePath = ScenarioUnit.from({ ior: ior, model: { uuid: unit.uuid, name: Reflect.get(unit, 'name') ?? '' }, ownerIor: '' }).typePath; // the ONE owner of the type path: the unit, from its ior + name — EVERY unit, class or part (S4 projection a); only what the path reads, never the whole model through the reader
    await this.typeFile(typePath).link(file.path);
    const links = [typePath];
    await file.write(JSON.stringify({ ior: ior, model: { ...model, links: links, copies: [] }, ownerIor: ownerIor }, null, 2)); // ruling D: the Model AS ITSELF; parts BY REFERENCE
    return ior;
  }

  typeFile(typePath) {
    const parent = this.path.includes('/') ? this.path.slice(0, this.path.lastIndexOf('/')) : '.'; // type/ is this Index's SIBLING (scenario.md layout)
    const segments = typePath.split('/').slice(2); // below EAMD.ucp/Scenario/ — the root this store's parent already is
    const name = segments.pop() ?? '';
    const root = new NodeJSFolder().init({
      name: parent,
    });
    return this.descend(root, segments).file(name);
  }

  descend(folder, segments) {
    const [first, ...rest] = segments;
    return first === undefined ? folder : this.descend(folder.folder(first), rest);
  }

  fileOf(uuid) {
    return this.shardOf(uuid).file(`${uuid}.scenario.json`);
  }

  get fileKind() {
    return NodeJSFile; // the store reads and writes THROUGH the file units (spec/scenario.md: never node:fs directly)
  }

  get folderKind() {
    return NodeJSFolder;
  }

  async remove(uuid = '') {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.remove');
  }

  async list() {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.list');
  }

  async link(unit, path) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.link');
  }

  async unlink(path) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.unlink');
  }

  async copy(unit, target) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.copy');
  }

  async sync(unit) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.sync');
  }

  async unitFor(file) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.unitFor');
  }
}

ScenarioIndex.start();
