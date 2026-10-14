import { StateModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/StateModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export class M2AbstractState extends UcpComponent<StateModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractState';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [StateModel] };
  }

  get state(): StateModel {
    return this.model instanceof StateModel ? this.model : new StateModel();
  }

  get position(): number {
    return this.state.position;
  }

  static get incorporates(): typeof StateModel {
    return StateModel; // the ONE authored mark (plan 2026-10-11 ruling 4): a stored StateModel unit is typed by THIS component
  }
}

M2AbstractState.start();
