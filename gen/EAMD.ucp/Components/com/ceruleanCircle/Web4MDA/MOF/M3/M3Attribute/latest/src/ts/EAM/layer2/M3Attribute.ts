import { AttributeModel } from '../../../../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Element } from '../../../../../../../../latest/src/ts/EAM/layer2/M3Element.js';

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
