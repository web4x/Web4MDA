import { ImportModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ImportModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';
import { M3Import } from '../../../../../../../M3/M3Import/latest/src/thinglish.ts/EAM/layer2/M3Import.class.js';

export class M2AbstractImport extends UcpComponent<ImportModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractImport';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ImportModel] };
  }

  static get incorporates(): typeof ImportModel {
    return ImportModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored ImportModel unit is typed by THIS component
  }
}

M2AbstractImport.start();
