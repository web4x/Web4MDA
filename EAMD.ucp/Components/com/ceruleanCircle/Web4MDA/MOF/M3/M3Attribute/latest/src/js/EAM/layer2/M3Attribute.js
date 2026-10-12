import { AttributeModel } from '../../../../../../../../latest/src/js/EAM/layer3/AttributeModel.js';
import { M3Element } from '../../../../../../latest/src/js/EAM/layer2/M3Element.js';

export class M3Attribute extends M3Element {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute';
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
