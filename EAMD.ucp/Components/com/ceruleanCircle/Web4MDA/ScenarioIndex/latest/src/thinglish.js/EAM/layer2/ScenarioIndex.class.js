import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/thinglish.js/EAM/layer2/InternetProfile.class.js';
import { Mof } from '../../../../../../latest/src/thinglish.js/EAM/layer2/Mof.class.js';
import { NodeJSFile } from '../../../../../../DefaultFile/latest/src/thinglish.js/EAM/layer2/NodeJSFile.class.js';
import { NodeJSFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.js/EAM/layer2/NodeJSFolder.class.js';
import { UcpUnit } from '../../../../../../latest/src/thinglish.js/EAM/layer2/UcpUnit.class.js';
import { ScenarioIndexModel } from '../layer3/ScenarioIndexModel.class.js';
import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.js/EAM/layer2/DefaultFolder.class.js';
import { SpecIteration } from '../../../../../../latest/src/thinglish.js/EAM/layer2/SpecIteration.class.js';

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
    await shard.file(`${unit.uuid}.scenario.json`).write(JSON.stringify({ ior: String(unit.ownIor), model: unit.unit, ownerIor: '' }, null, 2)); // the scenario-unit JSON form: references BY REFERENCE (model-json.md Storage form)
    return this;
  }

  async get(uuid) {
    const file = this.fileOf(uuid);
    if (!(await file.exists())) throw new Error(`ScenarioIndex.get: no unit '${uuid}' in the store (${file.path})`);
    const stored = JSON.parse(await file.read());
    const ior = Reflect.get(Mof.loadedClass('Web4MDA.Ior') ?? {}, 'parse').call(Mof.loadedClass('Web4MDA.Ior'), String(stored.ior)); // through the registry: Ior is a component, a static import would be a cycle
    if (!ior.isTyped) throw new Error(`ScenarioIndex.get: the stored IOR of '${uuid}' is untyped (ior.md rule 4) — its class is never guessed`);
    const key = Mof.key(ior.typeId?.namespace?.path ?? '', ior.typeId?.name ?? '');
    const type = Mof.loadedClass(key);
    if (!UcpUnit.isUnitClass(type)) throw new Error(`ScenarioIndex.get: '${key}' is not a loaded unit class (ior.md rule 9) — never a fallback to a declared class`);
    return new type().init(stored.model);
  }

  async has(uuid) {
    return this.fileOf(uuid).exists();
  }

  shardOf(uuid) {
    return this.descend(this, this.pathOf(uuid).split('/').slice(0, -1));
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
