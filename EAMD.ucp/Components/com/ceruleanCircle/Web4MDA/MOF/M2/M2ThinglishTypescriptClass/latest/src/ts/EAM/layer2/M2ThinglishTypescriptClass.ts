import { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { ImportModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { M2ThinglishClass } from '../../../../../../M2ThinglishClass/latest/src/ts/EAM/layer2/M2ThinglishClass.js';
import { M2TypescriptClass } from '../../../../../../M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/ts/EAM/layer2/M3Class.js';

/**
 * M2 — the Thinglish.ts class concept (Tron): TypeScript written the Thinglish way. An interface is an
 * abstract class `extends Interface` (TypeScript interfaces do not survive the build); `implements X` stays
 * (typed) AND the static `implements` getter is there (runtime); one type per file, named by kind:
 * `X.class.ts`, `X.interface.ts` (in the layout's `thinglish.ts` Folders). Thinglish.ts compiles to Thinglish.js, so
 * it asks the .js dialect for its file naming. An instance of M3Class.
 */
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

  /** `X.class.ts` / `X.interface.ts` — the .js dialect's rule with a .ts ending. */
  override extensionOf(c: ClassModel): string {
    return this.js.extensionOf(c).replace(/\.js$/, '.ts');
  }

  /** NodeNext resolves `./X.class.js` to `X.class.ts`: the specifier is the .js dialect's, verbatim. */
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
