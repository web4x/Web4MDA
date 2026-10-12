import { ImportModel } from '../../../../../../../../latest/src/js/EAM/layer3/ImportModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';
import { M3Import } from '../../../../../../../M3/M3Import/latest/src/js/EAM/layer2/M3Import.js';

export class M2AbstractImport extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractImport';
  }

  static get typeArguments() {
    return { UcpComponent: [ImportModel] };
  }

  static get incorporates() {
    return ImportModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored ImportModel unit is typed by THIS component
  }
}

M2AbstractImport.start();
