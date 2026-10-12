import { TypeAliasModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/TypeAliasModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';
import { M3TypeAlias } from '../../../../../../../M3/M3TypeAlias/latest/src/thinglish.ts/EAM/layer2/M3TypeAlias.class.js';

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

  static get incorporates(): typeof TypeAliasModel {
    return TypeAliasModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Q1 A): a stored TypeAliasModel unit is typed by THIS component
  }
}

M2AbstractTypeAlias.start();
