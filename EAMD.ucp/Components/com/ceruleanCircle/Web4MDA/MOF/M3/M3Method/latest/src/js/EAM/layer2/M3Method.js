import { MethodModel } from '../../../../../../../../latest/src/js/EAM/layer3/MethodModel.js';
import { M3Element } from '../../../../../../latest/src/js/EAM/layer2/M3Element.js';

export class M3Method extends M3Element {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Method';
  }

  static get typeArguments() {
    return { M3Element: [MethodModel] };
  }

  defaults() {
    return {
      name: 'M3Method',
      returnType: '',
      visibility: 'public',
    };
  }
}

M3Method.start();
