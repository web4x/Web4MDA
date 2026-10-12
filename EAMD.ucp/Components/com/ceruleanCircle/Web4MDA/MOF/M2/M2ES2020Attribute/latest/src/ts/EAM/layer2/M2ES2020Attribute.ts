import { Model } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Attribute } from '../../../../../../../M3/M3Attribute/latest/src/ts/EAM/layer2/M3Attribute.js';
import { M2AbstractAttribute } from '../../../../../../M2AbstractAttribute/latest/src/ts/EAM/layer2/M2AbstractAttribute.js';

/** M2 — the same attribute in ES2020: a public class field with an initializer; no types, no visibility. */
export class M2ES2020Attribute extends M2AbstractAttribute {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2ES2020Attribute';
  }

  override toSource(): string {
    const a = this.attribute;
    return `${a.isStatic ? 'static ' : ''}${a.name} = ${a.initializer};`;
  }
}

M2ES2020Attribute.start();
