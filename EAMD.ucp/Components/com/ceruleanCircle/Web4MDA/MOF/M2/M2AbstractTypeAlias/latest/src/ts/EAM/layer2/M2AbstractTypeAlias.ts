import { TypeAliasModel } from '../../../../../../../../latest/src/ts/EAM/layer3/TypeAliasModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { M3TypeAlias } from '../../../../../../../M3/M3TypeAlias/latest/src/ts/EAM/layer2/M3TypeAlias.js';

/**
 * M2 — a type alias, language-independent: the UcpComponent INCORPORATING a stored TypeAliasModel (plan 2026-10-11 ruling 4, Q1 A).
 * A stored TypeAliasModel unit's IOR is typed by THIS component. An instance of M3TypeAlias (rule 2, oopPO FORK 1 a).
 */
export class M2AbstractTypeAlias extends UcpComponent<TypeAliasModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractTypeAlias';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [TypeAliasModel] };
  }

  /** The model this component INCORPORATES — the ONE authored mark of the model → component map (plan 2026-10-11 ruling 4). */
  static get incorporates(): typeof TypeAliasModel {
    return TypeAliasModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored TypeAliasModel unit is typed by THIS component
  }

}

M2AbstractTypeAlias.start();
