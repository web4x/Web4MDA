import { MethodModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/MethodModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';
import { M3Method } from '../../../../../../../M3/M3Method/latest/src/thinglish.ts/EAM/layer2/M3Method.class.js';

export class M2AbstractMethod extends UcpComponent<MethodModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractMethod';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [MethodModel] };
  }

  static get incorporates(): typeof MethodModel {
    return MethodModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored MethodModel unit is typed by THIS component
  }
}

M2AbstractMethod.start();
