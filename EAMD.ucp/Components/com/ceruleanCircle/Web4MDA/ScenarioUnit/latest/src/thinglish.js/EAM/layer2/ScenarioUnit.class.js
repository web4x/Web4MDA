import { ScenarioUnitModel } from '../layer3/ScenarioUnitModel.class.js';
import { ScenarioIndex } from '../../../../../../ScenarioIndex/latest/src/thinglish.js/EAM/layer2/ScenarioIndex.class.js';
import { SpecIteration } from '../../../../../../latest/src/thinglish.js/EAM/layer2/SpecIteration.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class ScenarioUnit extends UcpComponent {
  constructor() {
    super();
  }

  static get typeArguments() {
    return { UcpComponent: [ScenarioUnitModel] };
  }

  get ior() {
    return this.model.ior ?? '';
  }

  get ownerIor() {
    return this.model.ownerIor ?? '';
  }

  get uuid() {
    return this.model.model?.uuid ?? '';
  }

  get links() {
    return this.model.model?.links ?? [];
  }

  get copies() {
    return this.model.model?.copies ?? [];
  }

  get indexPath() {
    return `EAMD.ucp/Scenario/Index/${new ScenarioIndex().init().pathOf(this.uuid)}`;
  }

  get typePath() {
    const speakable = this.model.model?.name || this.uuid;
    return `EAMD.ucp/Scenario/type/${this.ior.split('/').slice(3).join('/')}/${speakable}.scenario.json`;
  }

  toJSON() {
    return { ior: this.ior, model: this.model.model ?? { links: [], copies: [] }, ownerIor: this.ownerIor };
  }

  async save() {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.save');
  }

  async load() {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.load');
  }

  async link(path) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.link');
  }

  async unlink(path) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.unlink');
  }

  async copyTo(target) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.copyTo');
  }

  async sync() {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.sync');
  }

  async resolve(ior) {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('ScenarioUnit.resolve');
  }
}

ScenarioUnit.start();
