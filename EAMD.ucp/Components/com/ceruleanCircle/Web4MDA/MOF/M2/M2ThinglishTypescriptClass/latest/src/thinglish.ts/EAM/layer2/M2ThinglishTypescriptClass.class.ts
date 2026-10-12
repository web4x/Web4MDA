import { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { ImportModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ImportModel.class.js';
import { M2ThinglishClass } from '../../../../../../M2ThinglishClass/latest/src/thinglish.ts/EAM/layer2/M2ThinglishClass.class.js';
import { M2TypescriptClass } from '../../../../../../M2TypescriptClass/latest/src/thinglish.ts/EAM/layer2/M2TypescriptClass.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.ts/EAM/layer2/M3Class.class.js';

export class M2ThinglishTypescriptClass extends M2TypescriptClass {
  private js: M2ThinglishClass = new M2ThinglishClass().init();
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2ThinglishTypescriptClass';
  }

  override get directory(): string {
    return 'thinglish.ts';
  }

  override extensionOf(c: ClassModel): string {
    return this.js.extensionOf(c).replace(/\.js$/, '.ts');
  }

  override importFileOf(i: ImportModel): string {
    return this.js.importFileOf(i);
  }

  protected override defaults(): Init<ClassModel> {
    return {
      ...super.defaults(),
      name: 'M2ThinglishTypescriptClass',
      language: 'Thinglish',
      namespace: '',
    };
  }
}

M2ThinglishTypescriptClass.start();
