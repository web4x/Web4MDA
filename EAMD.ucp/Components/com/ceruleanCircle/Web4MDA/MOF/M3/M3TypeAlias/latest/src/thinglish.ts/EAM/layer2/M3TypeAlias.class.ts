import { TypeAliasModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/TypeAliasModel.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { M3Element } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/M3Element.class.js';

export class M3TypeAlias extends M3Element<TypeAliasModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3TypeAlias';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { M3Element: [TypeAliasModel] };
  }

  protected override defaults(): Init<TypeAliasModel> {
    return {
      name: 'M3TypeAlias',
      definition: '',
    };
  }
}

M3TypeAlias.start();
