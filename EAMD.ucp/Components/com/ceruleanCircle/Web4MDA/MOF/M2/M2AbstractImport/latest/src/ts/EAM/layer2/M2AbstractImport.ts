import { ImportModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { M3Import } from '../../../../../../../M3/M3Import/latest/src/ts/EAM/layer2/M3Import.js';

/**
 * M2 — an import, language-independent: the UcpComponent INCORPORATING a stored ImportModel (plan 2026-10-11 ruling 4, Q1 A).
 * A stored ImportModel unit's IOR is typed by THIS component. An instance of M3Import (rule 2, oopPO FORK 1 a).
 */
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

  /** The model this component INCORPORATES — the ONE authored mark of the model → component map (plan 2026-10-11 ruling 4). */
  static get incorporates(): typeof ImportModel {
    return ImportModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored ImportModel unit is typed by THIS component
  }

}

M2AbstractImport.start();
