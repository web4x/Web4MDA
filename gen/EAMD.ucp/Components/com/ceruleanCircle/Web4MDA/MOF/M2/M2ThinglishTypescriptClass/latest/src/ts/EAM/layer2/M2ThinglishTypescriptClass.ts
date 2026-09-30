import { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { ImportModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { M2ThinglishClass } from '../../../../../../M2ThinglishClass/latest/src/ts/EAM/layer2/M2ThinglishClass.js';
import { M2TypescriptClass } from '../../../../../../M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/ts/EAM/layer2/M3Class.js';

export class M2ThinglishTypescriptClass extends M2TypescriptClass {
  private js: M2ThinglishClass = new M2ThinglishClass().init();
  constructor() {
    super();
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
