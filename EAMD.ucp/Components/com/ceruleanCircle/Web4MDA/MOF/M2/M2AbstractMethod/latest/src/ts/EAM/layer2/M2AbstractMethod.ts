import { MethodModel } from '../../../../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { M3Method } from '../../../../../../../M3/M3Method/latest/src/ts/EAM/layer2/M3Method.js';

/**
 * M2 — a method, language-independent: the UcpComponent INCORPORATING a stored MethodModel (plan 2026-10-11 ruling 4, Q1 A).
 * A stored MethodModel unit's IOR is typed by THIS component. An instance of M3Method.
 */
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

  /** The model this component INCORPORATES — the ONE authored mark of the model → component map (plan 2026-10-11 ruling 4). */
  static get incorporates(): typeof MethodModel {
    return MethodModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored MethodModel unit is typed by THIS component
  }

}

M2AbstractMethod.start();
