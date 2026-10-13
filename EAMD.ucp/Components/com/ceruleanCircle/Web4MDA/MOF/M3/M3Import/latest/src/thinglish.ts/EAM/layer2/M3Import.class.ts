import { ImportModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ImportModel.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { M3Element } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/M3Element.class.js';

export class M3Import extends M3Element<ImportModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Import';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { M3Element: [ImportModel] };
  }

  protected override defaults(): Init<ImportModel> {
    return {
      name: 'M3Import',
      declaredBy: '',
    };
  }
}

M3Import.start();
