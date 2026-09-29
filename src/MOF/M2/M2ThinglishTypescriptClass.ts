import { ClassModel } from '../../ClassModel.js';
import type { Init } from '../../Model.js';
import { ImportModel } from '../../ImportModel.js';
import { M2ThinglishClass } from './M2ThinglishClass.js';
import { M2TypescriptClass } from './M2TypescriptClass.js';
import { M3Class } from '../M3/M3Class.js';

/**
 * M2 — the Thinglish.ts class concept (Tron): TypeScript written the Thinglish way. An interface is an
 * abstract class `extends Interface` (TypeScript interfaces do not survive the build); `implements X` stays
 * (typed) AND the static `implements` getter is there (runtime); one type per file, named by kind:
 * `X.class.ts`, `X.interface.ts` (in the layout's `thinglish.ts` Folders). Thinglish.ts compiles to Thinglish.js, so
 * it asks the .js dialect for its file naming. An instance of M3Class.
 */
export class M2ThinglishTypescriptClass extends M2TypescriptClass {
  private js: M2ThinglishClass = M2ThinglishClass.create();

  constructor() {
    super();
  }

  /** An instance of this M2 class, created by the M3 class of classes (M2 uses M3 to instantiate itself). */
  static override create(): M2ThinglishTypescriptClass {
    return new M3Class().init().instantiate(M2ThinglishTypescriptClass);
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
    };
  }
}
