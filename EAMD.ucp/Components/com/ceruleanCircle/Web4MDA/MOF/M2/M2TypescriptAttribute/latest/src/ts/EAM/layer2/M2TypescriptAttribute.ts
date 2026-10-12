import { Model } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Attribute } from '../../../../../../../M3/M3Attribute/latest/src/ts/EAM/layer2/M3Attribute.js';
import { M2AbstractAttribute } from '../../../../../../M2AbstractAttribute/latest/src/ts/EAM/layer2/M2AbstractAttribute.js';

/** M2 — the same attribute in TypeScript: visibility keyword, `override`, type annotation, initializer. */
export class M2TypescriptAttribute extends M2AbstractAttribute {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2TypescriptAttribute';
  }

  override toSource(): string {
    const a = this.attribute;
    const visibility = a.visibility === 'public' ? '' : `${a.visibility} `;
    const modifiers = `${a.isStatic ? 'static ' : ''}${a.isReadonly ? 'readonly ' : ''}${a.isOverride ? 'override ' : ''}`;
    const type = a.type === '' ? '' : `: ${a.type}`;
    return `${visibility}${modifiers}${a.name}${type} = ${a.initializer};`;
  }
}

M2TypescriptAttribute.start();
