import { Model } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/Model.class.js';
import { AttributeModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/AttributeModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';
import { M3Attribute } from '../../../../../../../M3/M3Attribute/latest/src/thinglish.js/EAM/layer2/M3Attribute.class.js';

export class M2AbstractAttribute extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractAttribute';
  }

  static get typeArguments() {
    return { UcpComponent: [AttributeModel] };
  }

  get attribute() {
    return this.model instanceof AttributeModel ? this.model : new AttributeModel();
  }

  toSource() {
    const a = this.attribute;
    return `${a.name}${a.type === '' ? '' : `: ${a.type}`}${a.initializer === '' ? '' : ` = ${a.initializer}`}`;
  }

  static get incorporates() {
    return AttributeModel; // the ONE authored mark (plan 2026-10-11 ruling 4): a stored AttributeModel unit is typed by THIS component
  }
}

M2AbstractAttribute.start();
