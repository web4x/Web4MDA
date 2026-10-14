import type { ClassModel } from '../layer3/ClassModel.class.js';
import { ItemModel } from '../layer3/ItemModel.class.js';
import { Defaults } from './Defaults.class.js';

export class DefinitionSource {
  constructor() {}

  static get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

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

  literal(m: ItemModel, indent: string = ''): string {
    const lines = [];
    for (const [key, value] of Object.entries(m)) if (this.isShown(m, key, value)) lines.push(`${indent}  ${key}: ${this.literalOf(key, value, `${indent}  `)},`);
    return [`new ${m.constructor.name}().init({`, ...lines, `${indent}})`].join('\n');
  }

  modelTypes(m: ItemModel): string[] {
    const names = [m.constructor.name];
    for (const value of Object.values(m)) {
      if (!Array.isArray(value)) continue;
      for (const v of value) if (v instanceof ItemModel) for (const n of this.modelTypes(v)) if (!names.includes(n)) names.push(n);
    }
    return names;
  }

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

  private isWritten(value: unknown): boolean {
    if (typeof value === 'boolean') return value;
    if (Array.isArray(value)) return value.length > 0;
    if (value !== null && typeof value === 'object') return Object.keys(value).length > 0;
    return true;
  }

  private literalOf(key: string, value: unknown, indent: string): string {
    if (typeof value === 'string') return this.quoted(value);
    if (Array.isArray(value) && value.some((v) => v instanceof ItemModel)) return ['[', ...value.map((v) => `${indent}  ${this.literal(v, `${indent}  `)},`), `${indent}]`].join('\n');
    if (Array.isArray(value) && key === 'body') return ['[', ...value.map((v) => `${indent}  ${this.quoted(String(v))},`), `${indent}]`].join('\n');
    if (Array.isArray(value)) return `[${value.map((v) => this.quoted(String(v))).join(', ')}]`;
    if (value !== null && typeof value === 'object') return `{ ${Object.entries(value).map(([k, v]) => `${/^\w+$/.test(k) ? k : this.quoted(k)}: ${this.literalOf(k, v, indent)}`).join(', ')} }`;
    return String(value);
  }

  private quoted(text: string): string {
    return /['\u0000-\u001f]/.test(text) ? JSON.stringify(text) : `'${text.replace(/\\/g, '\\\\')}'`;
  }
}
