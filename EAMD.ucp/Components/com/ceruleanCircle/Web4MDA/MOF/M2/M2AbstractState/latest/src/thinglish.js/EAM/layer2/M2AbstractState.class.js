import { StateModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/StateModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class M2AbstractState extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractState';
  }

  static get typeArguments() {
    return { UcpComponent: [StateModel] };
  }

  get state() {
    return this.model instanceof StateModel ? this.model : new StateModel();
  }

  get position() {
    return this.state.position;
  }

  static get incorporates() {
    return StateModel; // the ONE authored mark (plan 2026-10-11 ruling 4): a stored StateModel unit is typed by THIS component
  }
}

M2AbstractState.start();
