import { Model } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/Model.class.js';
import { M3Attribute } from '../../../../../../../M3/M3Attribute/latest/src/thinglish.js/EAM/layer2/M3Attribute.class.js';
import { M2AbstractAttribute } from '../../../../../../M2AbstractAttribute/latest/src/thinglish.js/EAM/layer2/M2AbstractAttribute.class.js';

export class M2TypescriptAttribute extends M2AbstractAttribute {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2TypescriptAttribute';
  }

  toSource() {
    const a = this.attribute;
    const visibility = a.visibility === 'public' ? '' : `${a.visibility} `;
    const modifiers = `${a.isStatic ? 'static ' : ''}${a.isReadonly ? 'readonly ' : ''}${a.isOverride ? 'override ' : ''}`;
    const type = a.type === '' ? '' : `: ${a.type}`;
    return `${visibility}${modifiers}${a.name}${type} = ${a.initializer};`;
  }
}

M2TypescriptAttribute.start();
