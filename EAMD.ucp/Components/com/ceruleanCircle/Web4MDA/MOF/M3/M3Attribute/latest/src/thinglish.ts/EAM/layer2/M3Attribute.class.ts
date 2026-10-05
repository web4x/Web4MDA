import { AttributeModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/AttributeModel.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { M3Element } from '../../../../../../M3Element/latest/src/thinglish.ts/EAM/layer2/M3Element.class.js';

export class M3Attribute extends M3Element<AttributeModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { M3Element: [AttributeModel] };
  }

  protected override defaults(): Init<AttributeModel> {
    return {
      name: 'M3Attribute',
      type: '',
      visibility: 'public',
      initializer: '',
    };
  }
}

M3Attribute.start();
