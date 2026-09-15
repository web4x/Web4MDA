import { ClassModel } from '../../ClassModel.js';
import { M2ES2020Class } from './M2ES2020Class.js';
import { M3Class } from '../M3/M3Class.js';

/**
 * M2 — the Thinglish class concept (Tron, spec/thinglish.md): pure JavaScript in execution, extended by
 * CONVENTION. An interface is a class that `extends Interface`; `implements` is a static getter returning
 * the Interface classes; `import type` becomes a value import because the interface IS a class.
 * One type per file, named by kind: `gen/thinglish/X.class.js`, `gen/thinglish/X.interface.js`. An instance of M3Class.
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
    return 'thinglish';
  }

  /** One type per file, named by its kind (Tron): `X.class.js`, `X.interface.js`. */
  override extensionOf(c: ClassModel): string {
    return c.isInterface ? 'interface.js' : 'class.js';
  }

  /** `export class X extends Interface { … }` — members throw: an interface is a shape, never an object. */
  protected override interfaceSource(c: ClassModel): string {
    const lines: string[] = [...this.importLines(c), "import { Interface } from './Interface.class.js';", ''];
    lines.push(`export class ${c.name} extends ${c.superclass === '' ? 'Interface' : c.superclass} {`);
    lines.push('  constructor() {', '    super();', '  }');
    for (const m of c.methods) {
      lines.push('');
      lines.push(`  ${this.signature(m)} {`, `    throw new Error('${c.name}.${m.name}: interface member');`, '  }');
    }
    lines.push('}');
    return lines.join('\n') + '\n';
  }

  /**
   * Imports point at the kind-named files. TypeScript (verbatimModuleSyntax) can only import an interface
   * type-only, so `import type { X } from './X.js'` → `import { X } from './X.interface.js'` (a value import:
   * the interface IS a class here) and `import { X } from './X.js'` → `import { X } from './X.class.js'`.
   */
  protected override importLines(c: ClassModel): string[] {
    return c.imports.map((l) =>
      l.startsWith('import type ')
        ? l.replace(/^import type /, 'import ').replace(/\.js';$/, ".interface.js';")
        : l.replace(/\.js';$/, ".class.js';"),
    );
  }

  /** After the constructor: `static get implements() { return [A, B]; }` when the class implements anything. */
  protected override constructorLines(c: ClassModel): string[] {
    const lines = super.constructorLines(c);
    if (c.interfaces.length === 0) return lines;
    return [...lines, '', '  static get implements() {', `    return [${c.interfaces.join(', ')}];`, '  }'];
  }

  protected override defaultModel(): ClassModel {
    const c = super.defaultModel();
    c.name = 'M2ThinglishClass';
    c.language = 'Thinglish';
    return c;
  }
}
