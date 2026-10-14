import { StateModel } from '../../../../../../../../latest/src/ts/EAM/layer3/StateModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * M2 — a state, language-independent: the machinery field a class keeps (ClassModel.states, oopPO ruling 1), placed at its
 * `position` among the class's fields. Only EXECUTING targets render a state (verbatim, in their field syntax); diagrams never
 * reach it. The ONE component that incorporates StateModel (plan 2026-10-11 ruling 4).
 */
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

  /** The model this component INCORPORATES — the ONE authored mark of the model → component map (plan 2026-10-11 ruling 4). */
  static get incorporates(): typeof StateModel {
    return StateModel; // the ONE authored mark (plan 2026-10-11 ruling 4): a stored StateModel unit is typed by THIS component
  }

}

M2AbstractState.start();
