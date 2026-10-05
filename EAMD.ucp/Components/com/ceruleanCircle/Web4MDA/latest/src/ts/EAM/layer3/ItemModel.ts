import { Defaults } from '../layer2/Defaults.js';
import type { Init } from './Model.js';
import { ModelUnit } from './ModelUnit.js';

/**
 * ItemModel — the displayable model (Tron): every model that is shown carries displayName, icon, badge, description
 * beside uuid and name. Their defaults are central (`Defaults`, spec/model-json.md AC7): `displayName` derives from
 * `name` — at birth and again in `init()` when the JSON leaves it out — icon, badge and description are the central values.
 */
export abstract class ItemModel extends ModelUnit {
  displayName = Defaults.displayNameOf(this.name);
  icon = Defaults.icon;
  badge = Defaults.badge;
  description = Defaults.description;

  constructor() {
    super();
  }

  override init(json: Init<this>): this {
    super.init(json);
    if (!('displayName' in json) && this.displayName === '') this.displayName = Defaults.displayNameOf(this.name); // the class's own value stays
    return this;
  }

  /**
   * This model as its prettified `init({ … })` literal (spec/model-json.md AC6, plan d729ecd I4): the ONE written form of a
   * model source. Keys in declaration order; `uuid` and `name` always; a displayable key only when it differs from what
   * `init({ uuid, name })` derives; a class's own string always, a boolean only when true, a list or record only when non-empty.
   */
  toLiteral(indent: string = ''): string {
    const inherited = Object.keys(Reflect.construct(ItemModel, []));
    const fresh = Reflect.construct(this.constructor, []).init({
      uuid: this.uuid,
      name: this.name,
    });
    const lines = [];
    for (const [key, value] of Object.entries(this)) {
      const shown = key === 'uuid' || key === 'name' ? true : inherited.includes(key) ? JSON.stringify(value) !== JSON.stringify(fresh[key]) : this.isWritten(value);
      if (shown) lines.push(`${indent}  ${key}: ${this.literalOf(key, value, `${indent}  `)},`);
    }
    return [`new ${this.constructor.name}().init({`, ...lines, `${indent}})`].join('\n');
  }

  /** The model types this literal constructs — itself, then every nested model's, each once, in first-use order. */
  modelTypes(): string[] {
    const names = [this.constructor.name];
    for (const value of Object.values(this)) {
      if (!Array.isArray(value)) continue;
      for (const v of value) if (v instanceof ItemModel) for (const n of v.modelTypes()) if (!names.includes(n)) names.push(n);
    }
    return names;
  }

  /** Whether a class's own value is written: a boolean when true, a list or record when non-empty, everything else always. */
  private isWritten(value: unknown): boolean {
    if (typeof value === 'boolean') return value;
    if (Array.isArray(value)) return value.length > 0;
    if (value !== null && typeof value === 'object') return Object.keys(value).length > 0;
    return true;
  }

  /** One value in literal form: nested models and `body` one per line, other lists and records inline. */
  private literalOf(key: string, value: unknown, indent: string): string {
    if (typeof value === 'string') return this.quoted(value);
    if (Array.isArray(value) && value.some((v) => v instanceof ItemModel)) return ['[', ...value.map((v) => `${indent}  ${v.toLiteral(`${indent}  `)},`), `${indent}]`].join('\n');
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
