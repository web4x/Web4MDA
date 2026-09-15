import { ClassModel } from '../../ClassModel.js';
import { ImportModel } from '../../ImportModel.js';
import { MethodModel } from '../../MethodModel.js';
import { M2AbstractRelationship } from './M2AbstractRelationship.js';
import { M2ES2020Class } from './M2ES2020Class.js';
import { M3Class } from '../M3/M3Class.js';

/**
 * M2 — the Thinglish.js class concept (Tron, spec/thinglish.md): pure JavaScript in execution, extended by
 * CONVENTION. An interface is an abstract class that `extends Interface` — here its abstract members become
 * members that THROW; `implements` is the static getter every JS-family language renders. One type per
 * file, named by kind: `gen/thinglish.js/X.class.js`, `gen/thinglish.js/X.interface.js`. An instance of M3Class.
 */
export class M2ThinglishClass extends M2ES2020Class {
  constructor() {
    super();
  }

  /** An instance of this M2 class, created by the M3 class of classes (M2 uses M3 to instantiate itself). */
  static override create(): M2ThinglishClass {
    return new M3Class().init().instantiate(M2ThinglishClass);
  }

  override get directory(): string {
    return 'thinglish.js';
  }

  /** One type per file, named by its kind (Tron): `X.class.js`, `X.interface.js`. */
  override extensionOf(c: ClassModel): string {
    return c.isInterface ? 'interface.js' : 'class.js';
  }

  /** Imports point at the kind-named files: `./X.interface.js` for an interface, `./X.class.js` for a class. */
  override importLine(i: ImportModel): string {
    return `import { ${i.name} } from '${i.from.replace(/\.js$/, i.isInterface ? '.interface.js' : '.class.js')}';`;
  }

  /** An abstract member is rendered — as a member that throws: an interface is a shape, never an object. */
  protected override renders(_m: MethodModel): boolean {
    return true;
  }

  protected override relationshipLines(end: M2AbstractRelationship, c: ClassModel): string[] {
    if (!c.isInterface) return super.relationshipLines(end, c);
    return ['', `  get ${end.name}() {`, `    throw new Error('${c.name}.${end.name}: interface member');`, '  }'];
  }

  protected override methodLines(m: MethodModel, c: ClassModel): string[] {
    if (!m.isAbstract) return super.methodLines(m, c);
    return [`  ${this.signature(m)} {`, `    throw new Error('${c.name}.${m.name}: interface member');`, '  }'];
  }

  protected override defaultModel(): ClassModel {
    const c = super.defaultModel();
    c.name = 'M2ThinglishClass';
    c.language = 'Thinglish';
    return c;
  }
}
