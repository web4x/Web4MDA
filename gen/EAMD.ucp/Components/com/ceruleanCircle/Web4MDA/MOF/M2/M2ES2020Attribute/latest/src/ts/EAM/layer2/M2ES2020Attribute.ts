import { Model } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Attribute } from '../../../../../../../M3/M3Attribute/latest/src/ts/EAM/layer2/M3Attribute.js';
import { M2AbstractAttribute } from '../../../../../../M2AbstractAttribute/latest/src/ts/EAM/layer2/M2AbstractAttribute.js';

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
