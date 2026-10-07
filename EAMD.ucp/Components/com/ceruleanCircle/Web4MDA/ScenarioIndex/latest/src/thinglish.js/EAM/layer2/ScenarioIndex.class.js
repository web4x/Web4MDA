import { InternetProfile } from '../../../../../../Ior/InternetProfile/latest/src/thinglish.js/EAM/layer2/InternetProfile.class.js';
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

  get profile() {
    const m = this.model;
    return m instanceof ScenarioIndexModel ? m.profile : undefined;
  }

  pathOf(uuid) {
    return `${[...uuid.slice(0, 5)].join('/')}/${uuid}.scenario.json`;
  }

  async put(unit) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.put');
  }

  async get(uuid) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.get');
  }

  async has(uuid) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioIndex.has');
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
