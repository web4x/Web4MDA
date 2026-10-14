import type { ClassModel } from '../layer3/ClassModel.js';
import { ItemModel } from '../layer3/ItemModel.js';
import { Defaults } from './Defaults.js';

/**
 * DefinitionSource — a class's model source, `model/<Name>Definition.ts` (spec 12 rule 4), as a PURE FUNCTION of its
 * JSON state (plan d729ecd I4, oopPO option A + C1/C2): `definition(load(D), prefix) == D` is gated for every Definition,
 * so a state change (`UcpComponent.move()`) can only ever change the literal. Keys in the model's declaration order;
 * `uuid` and `name` always; a centrally defaulted key (`Defaults`) only when it differs from its default; a class's own
 * string always, a boolean only when true, a list or record only when non-empty.
 */
export class DefinitionSource {
  constructor() {}

  static get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  /** The whole Definition file: the model types the literal constructs (ClassModel first), the doc, the class, the literal. */
  definition(c: ClassModel, prefix: string): string {
    const types = this.modelTypes(c).filter((t) => t !== 'ClassModel').sort();
    return [
      ...['ClassModel', ...types].map((t) => `import { ${t} } from '${prefix}${t}.js';`),
      '',
      '/**',
      ` * The model source of \`${c.name}\` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's \`model/\`.`,
      " * The model generates the class's `src/`; `M1Catalog.load()` collects it (rule 5).",
      ' */',
      `export class ${c.name}Definition {`,
      '  constructor() {}',
      '',
      '  get model(): ClassModel {',
      `    return ${this.literal(c, '    ')};`,
      '  }',
      '}',
      '',
    ].join('\n');
  }

  /** One model as its prettified `init({ … })` literal (spec/model-json.md AC6). */
  literal(m: ItemModel, indent: string = ''): string {
    const lines = [];
    for (const [key, value] of Object.entries(m)) if (this.isShown(m, key, value)) lines.push(`${indent}  ${key}: ${this.literalOf(key, value, `${indent}  `)},`);
    return [`new ${m.constructor.name}().init({`, ...lines, `${indent}})`].join('\n');
  }

  /** The model types a literal constructs — the model's own, then every nested model's, each once, in first-use order. */
  modelTypes(m: ItemModel): string[] {
    const names = [m.constructor.name];
    for (const value of Object.values(m)) {
      if (!Array.isArray(value)) continue;
      for (const v of value) if (v instanceof ItemModel) for (const n of this.modelTypes(v)) if (!names.includes(n)) names.push(n);
    }
    return names;
  }

  /** Whether a key is written: identity always, a central default only when overridden, a class's own value by isWritten. */
  private isShown(m: ItemModel, key: string, value: unknown): boolean {
    if (key === 'uuid' || key === 'name') return true;
    if (key === 'displayName') return value !== Defaults.displayNameOf(m.name);
    if (key === 'icon') return value !== Defaults.icon;
    if (key === 'badge') return value !== Defaults.badge;
    if (key === 'description') return value !== Defaults.description;
    if (key === 'version') return value !== Defaults.version;
    if (key === 'position') return value !== Defaults.position;
    return this.isWritten(value);
  }

  /** A class's own value: a boolean when true, a list or record when non-empty, everything else always. */
  private isWritten(value: unknown): boolean {
    if (typeof value === 'boolean') return value;
    if (Array.isArray(value)) return value.length > 0;
    if (value !== null && typeof value === 'object') return Object.keys(value).length > 0;
    return true;
  }

  /** One value in literal form: nested models and `body` one per line, other lists and records inline. */
  private literalOf(key: string, value: unknown, indent: string): string {
    if (typeof value === 'string') return this.quoted(value);
    if (Array.isArray(value) && value.some((v) => v instanceof ItemModel)) return ['[', ...value.map((v) => `${indent}  ${this.literal(v, `${indent}  `)},`), `${indent}]`].join('\n');
    if (Array.isArray(value) && key === 'body') return ['[', ...value.map((v) => `${indent}  ${this.quoted(String(v))},`), `${indent}]`].join('\n');
    if (Array.isArray(value)) return `[${value.map((v) => this.quoted(String(v))).join(', ')}]`;
    if (value !== null && typeof value === 'object') return `{ ${Object.entries(value).map(([k, v]) => `${/^\w+$/.test(k) ? k : this.quoted(k)}: ${this.literalOf(k, v, indent)}`).join(', ')} }`;
    return String(value);
  }

  /** A string in single quotes — or JSON's double-quoted, fully escaped form when it holds a single quote or a control character. */
  private quoted(text: string): string {
    return /['\u0000-\u001f]/.test(text) ? JSON.stringify(text) : `'${text.replace(/\\/g, '\\\\')}'`;
  }
}
