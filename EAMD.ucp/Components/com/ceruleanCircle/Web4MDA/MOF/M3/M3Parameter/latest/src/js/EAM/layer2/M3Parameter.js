import { ParameterModel } from '../../../../../../../../latest/src/js/EAM/layer3/ParameterModel.js';
import { M3Element } from '../../../../../../latest/src/js/EAM/layer2/M3Element.js';

export class M3Parameter extends M3Element {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Parameter';
  }

  static get typeArguments() {
    return { M3Element: [ParameterModel] };
  }

  defaults() {
    return {
      name: 'M3Parameter',
      type: '',
      defaultValue: '',
    };
  }
}

M3Parameter.start();
