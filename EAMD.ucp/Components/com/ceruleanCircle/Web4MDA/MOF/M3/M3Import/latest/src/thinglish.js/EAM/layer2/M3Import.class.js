import { ImportModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ImportModel.class.js';
import { M3Element } from '../../../../../../latest/src/thinglish.js/EAM/layer2/M3Element.class.js';

export class M3Import extends M3Element {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Import';
  }

  static get typeArguments() {
    return { M3Element: [ImportModel] };
  }

  defaults() {
    return {
      name: 'M3Import',
      declaredBy: '',
    };
  }
}

M3Import.start();
