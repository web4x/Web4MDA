import { Defaults } from '../layer2/Defaults.class.js';
import { ModelUnit } from './ModelUnit.class.js';

export class ItemModel extends ModelUnit {
  displayName = Defaults.displayNameOf(this.name);
  icon = Defaults.icon;
  badge = Defaults.badge;
  description = Defaults.description;
  constructor() {
    super();
  }

  init(json) {
    super.init(json);
    if (!('displayName' in json) && this.displayName === '') this.displayName = Defaults.displayNameOf(this.name); // the class's own value stays
    return this;
  }

  toLiteral(indent = '') {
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

  modelTypes() {
    const names = [this.constructor.name];
    for (const value of Object.values(this)) {
      if (!Array.isArray(value)) continue;
      for (const v of value) if (v instanceof ItemModel) for (const n of v.modelTypes()) if (!names.includes(n)) names.push(n);
    }
    return names;
  }

  isWritten(value) {
    if (typeof value === 'boolean') return value;
    if (Array.isArray(value)) return value.length > 0;
    if (value !== null && typeof value === 'object') return Object.keys(value).length > 0;
    return true;
  }

  literalOf(key, value, indent) {
    if (typeof value === 'string') return this.quoted(value);
    if (Array.isArray(value) && value.some((v) => v instanceof ItemModel)) return ['[', ...value.map((v) => `${indent}  ${v.toLiteral(`${indent}  `)},`), `${indent}]`].join('\n');
    if (Array.isArray(value) && key === 'body') return ['[', ...value.map((v) => `${indent}  ${this.quoted(String(v))},`), `${indent}]`].join('\n');
    if (Array.isArray(value)) return `[${value.map((v) => this.quoted(String(v))).join(', ')}]`;
    if (value !== null && typeof value === 'object') return `{ ${Object.entries(value).map(([k, v]) => `${/^\w+$/.test(k) ? k : this.quoted(k)}: ${this.literalOf(k, v, indent)}`).join(', ')} }`;
    return String(value);
  }

  quoted(text) {
    return /['\u0000-\u001f]/.test(text) ? JSON.stringify(text) : `'${text.replace(/\\/g, '\\\\')}'`;
  }
}
