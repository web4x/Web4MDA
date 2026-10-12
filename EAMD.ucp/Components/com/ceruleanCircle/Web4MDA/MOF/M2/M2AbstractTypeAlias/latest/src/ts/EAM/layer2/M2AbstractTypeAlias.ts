import { TypeAliasModel } from '../../../../../../../../latest/src/ts/EAM/layer3/TypeAliasModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * M2 — a type alias, language-independent: the UcpComponent INCORPORATING a stored TypeAliasModel (plan 2026-10-11 ruling 4, Q1 A).
 * A stored TypeAliasModel unit's IOR is typed by THIS component. No M3 counterpart exists — none is invented.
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
