import { ParameterModel } from '../../../../../../../../latest/src/js/EAM/layer3/ParameterModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';

export class M2AbstractParameter extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractParameter';
  }

  static get typeArguments() {
    return { UcpComponent: [ParameterModel] };
  }

  static get incorporates() {
    return ParameterModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored ParameterModel unit is typed by THIS component
  }
}

M2AbstractParameter.start();
