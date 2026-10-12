import { Model } from '../../../../../../../../latest/src/js/EAM/layer3/Model.js';
import { M3Attribute } from '../../../../../../../M3/M3Attribute/latest/src/js/EAM/layer2/M3Attribute.js';
import { M2AbstractAttribute } from '../../../../../../M2AbstractAttribute/latest/src/js/EAM/layer2/M2AbstractAttribute.js';

export class M2MermaidAttribute extends M2AbstractAttribute {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2MermaidAttribute';
  }

  toSource() {
    const a = this.attribute;
    const type = a.type === '' ? '' : `${a.type.replace(/[<>[\]]/g, '~')} `;
    return `${a.visibility === 'private' ? '-' : a.visibility === 'protected' ? '#' : '+'}${type}${a.name}${a.isStatic ? '$' : ''}`;
  }
}

M2MermaidAttribute.start();
