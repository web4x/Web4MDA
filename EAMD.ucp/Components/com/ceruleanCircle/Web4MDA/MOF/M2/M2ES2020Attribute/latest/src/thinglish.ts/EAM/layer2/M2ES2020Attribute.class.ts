import { Model } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { M3Attribute } from '../../../../../../../M3/M3Attribute/latest/src/thinglish.ts/EAM/layer2/M3Attribute.class.js';
import { M2AbstractAttribute } from '../../../../../../M2AbstractAttribute/latest/src/thinglish.ts/EAM/layer2/M2AbstractAttribute.class.js';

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
