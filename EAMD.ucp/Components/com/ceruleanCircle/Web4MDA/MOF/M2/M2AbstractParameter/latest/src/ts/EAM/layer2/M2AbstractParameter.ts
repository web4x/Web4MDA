import { ParameterModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * M2 — a parameter, language-independent: the UcpComponent INCORPORATING a stored ParameterModel (plan 2026-10-11 ruling 4, Q1 A).
 * A stored ParameterModel unit's IOR is typed by THIS component. No M3 counterpart exists — none is invented.
 */
export class M2AbstractParameter extends UcpComponent<ParameterModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractParameter';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ParameterModel] };
  }

  /** The model this component INCORPORATES — the ONE authored mark of the model → component map (plan 2026-10-11 ruling 4). */
  static get incorporates(): typeof ParameterModel {
    return ParameterModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored ParameterModel unit is typed by THIS component
  }

}

M2AbstractParameter.start();
