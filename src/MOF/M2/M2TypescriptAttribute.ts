import { Model } from '../../Model.js';
import { M3Attribute } from '../M3/M3Attribute.js';
import { M2AbstractAttribute } from './M2AbstractAttribute.js';

/** M2 — the same attribute in TypeScript: visibility keyword, `override`, type annotation, initializer. */
export class M2TypescriptAttribute extends M2AbstractAttribute {
  constructor() {
    super();
  }

  static override create(model?: Model): M2TypescriptAttribute {
    return new M3Attribute().init().instantiate(M2TypescriptAttribute, model);
  }

  override toSource(): string {
    const a = this.attribute;
    const visibility = a.visibility === 'public' ? '' : `${a.visibility} `;
    const modifiers = `${a.isStatic ? 'static ' : ''}${a.isReadonly ? 'readonly ' : ''}${a.isOverride ? 'override ' : ''}`;
    const type = a.type === '' ? '' : `: ${a.type}`;
    return `${visibility}${modifiers}${a.name}${type} = ${a.initializer};`;
  }
}
