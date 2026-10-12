import { ParameterModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ParameterModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';
import { M3Parameter } from '../../../../../../../M3/M3Parameter/latest/src/thinglish.ts/EAM/layer2/M3Parameter.class.js';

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

  static get incorporates(): typeof ParameterModel {
    return ParameterModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored ParameterModel unit is typed by THIS component
  }
}

M2AbstractParameter.start();
