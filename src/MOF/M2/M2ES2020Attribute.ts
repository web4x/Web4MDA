import { Model } from '../../Model.js';
import { M3Attribute } from '../M3/M3Attribute.js';
import { M2AbstractAttribute } from './M2AbstractAttribute.js';

/** M2 — the same attribute in ES2020: a public class field with an initializer; no types, no visibility. */
export class M2ES2020Attribute extends M2AbstractAttribute {
  constructor() {
    super();
  }

  override toSource(): string {
    const a = this.attribute;
    return `${a.isStatic ? 'static ' : ''}${a.name} = ${a.initializer};`;
  }
}

M2ES2020Attribute.start();
