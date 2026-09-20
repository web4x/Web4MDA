import { Model } from '../../Model.js';
import { M3Attribute } from '../M3/M3Attribute.js';
import { M2AbstractAttribute } from './M2AbstractAttribute.js';

/** M2 — the same attribute in PlantUML: `-`/`+` visibility, `name: type = initializer`. */
export class M2PlantUmlAttribute extends M2AbstractAttribute {
  constructor() {
    super();
  }

  static override create(model?: Model): M2PlantUmlAttribute {
    return new M3Attribute().init().instantiate(M2PlantUmlAttribute, model);
  }

  override toSource(): string {
    const a = this.attribute;
    const type = a.type === '' ? '' : `: ${a.type}`;
    return `${a.visibility === 'private' ? '-' : a.visibility === 'protected' ? '#' : '+'}${a.isStatic ? '{static} ' : ''}${a.name}${type} = ${a.initializer}`;
  }
}
