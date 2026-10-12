import { ParameterModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ParameterModel.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { M3Element } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/M3Element.class.js';

export class M3Parameter extends M3Element<ParameterModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Parameter';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { M3Element: [ParameterModel] };
  }

  protected override defaults(): Init<ParameterModel> {
    return {
      name: 'M3Parameter',
      type: '',
      defaultValue: '',
    };
  }
}

M3Parameter.start();
