import { AttributeModel } from '../../../../../../../../src/thinglish.js/EAM/layer3/AttributeModel.class.js';
import { M3Element } from '../../../../../../../../src/thinglish.js/EAM/layer2/M3Element.class.js';

export class M3Attribute extends M3Element {
  constructor() {
    super();
  }

  static get typeArguments() {
    return { M3Element: [AttributeModel] };
  }

  defaults() {
    return {
      name: 'M3Attribute',
      type: '',
      visibility: 'public',
      initializer: '',
    };
  }
}

M3Attribute.start();
