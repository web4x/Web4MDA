import { ParameterModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ParameterModel.class.js';
import { M3Element } from '../../../../../../latest/src/thinglish.js/EAM/layer2/M3Element.class.js';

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
