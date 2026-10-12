import { TypeAliasModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/TypeAliasModel.class.js';
import { M3Element } from '../../../../../../latest/src/thinglish.js/EAM/layer2/M3Element.class.js';

export class M3TypeAlias extends M3Element {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3TypeAlias';
  }

  static get typeArguments() {
    return { M3Element: [TypeAliasModel] };
  }

  defaults() {
    return {
      name: 'M3TypeAlias',
      definition: '',
    };
  }
}

M3TypeAlias.start();
