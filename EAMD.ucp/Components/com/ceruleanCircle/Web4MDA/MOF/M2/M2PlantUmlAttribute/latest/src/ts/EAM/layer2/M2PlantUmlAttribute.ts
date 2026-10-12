import { Model } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Attribute } from '../../../../../../../M3/M3Attribute/latest/src/ts/EAM/layer2/M3Attribute.js';
import { M2AbstractAttribute } from '../../../../../../M2AbstractAttribute/latest/src/ts/EAM/layer2/M2AbstractAttribute.js';

/** M2 — the same attribute in PlantUML: `-`/`+` visibility, `name: type = initializer`. */
export class M2PlantUmlAttribute extends M2AbstractAttribute {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2PlantUmlAttribute';
  }

  override toSource(): string {
    const a = this.attribute;
    const type = a.type === '' ? '' : `: ${a.type}`;
    return `${a.visibility === 'private' ? '-' : a.visibility === 'protected' ? '#' : '+'}${a.isStatic ? '{static} ' : ''}${a.name}${type} = ${a.initializer}`;
  }
}

M2PlantUmlAttribute.start();
