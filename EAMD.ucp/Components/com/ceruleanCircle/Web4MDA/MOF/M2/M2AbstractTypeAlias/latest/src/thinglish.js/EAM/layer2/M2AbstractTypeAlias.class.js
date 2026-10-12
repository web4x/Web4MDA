import { TypeAliasModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/TypeAliasModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';
import { M3TypeAlias } from '../../../../../../../M3/M3TypeAlias/latest/src/thinglish.js/EAM/layer2/M3TypeAlias.class.js';

export class M2AbstractTypeAlias extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractTypeAlias';
  }

  static get typeArguments() {
    return { UcpComponent: [TypeAliasModel] };
  }

  static get incorporates() {
    return TypeAliasModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored TypeAliasModel unit is typed by THIS component
  }
}

M2AbstractTypeAlias.start();
