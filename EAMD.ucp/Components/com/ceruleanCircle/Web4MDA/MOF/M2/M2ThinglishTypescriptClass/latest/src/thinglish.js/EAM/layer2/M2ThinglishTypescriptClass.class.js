import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { ImportModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ImportModel.class.js';
import { M2ThinglishClass } from '../../../../../../M2ThinglishClass/latest/src/thinglish.js/EAM/layer2/M2ThinglishClass.class.js';
import { M2TypescriptClass } from '../../../../../../M2TypescriptClass/latest/src/thinglish.js/EAM/layer2/M2TypescriptClass.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.js/EAM/layer2/M3Class.class.js';

export class M2ThinglishTypescriptClass extends M2TypescriptClass {
  js = new M2ThinglishClass().init();
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2ThinglishTypescriptClass';
  }

  get directory() {
    return 'thinglish.ts';
  }

  extensionOf(c) {
    return this.js.extensionOf(c).replace(/\.js$/, '.ts');
  }

  importFileOf(i) {
    return this.js.importFileOf(i);
  }

  defaults() {
    return {
      ...super.defaults(),
      name: 'M2ThinglishTypescriptClass',
      language: 'Thinglish',
      namespace: '',
    };
  }
}

M2ThinglishTypescriptClass.start();
