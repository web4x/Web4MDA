import { Model } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/Model.class.js';
import { AttributeModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/AttributeModel.class.js';
import { FieldModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/FieldModel.class.js';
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
    return this.model instanceof FieldModel ? this.model : new AttributeModel();
  }

  get notationType() {
    const a = this.attribute;
    if (a.type !== '') return a.type;
    const v = a.initializer.trim();
    if (/^(['"`])[\s\S]*\1$/.test(v)) return 'string';
    if (v === 'true' || v === 'false') return 'boolean';
    if (/^-?\d+n$/.test(v)) return 'bigint';
    if (/^-?\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(v)) return 'number';
    return '';
  }

  get isPrimitive() {
    const t = this.attribute.type.trim();
    return t !== '' && this.isPrimitiveType(t);
  }

  isPrimitiveType(type) {
    const t = type.trim();
    const array = /^(?:readonly )?(.+)\[\]$/.exec(t);
    if (array !== null) return this.isPrimitiveType((array[1] ?? '').replace(/^\((.*)\)$/, '$1'));
    const record = /^Record<\s*string\s*,\s*(.+)>$/.exec(t);
    if (record !== null) return this.isPrimitiveType(record[1] ?? '');
    return t.split('|').map((x) => x.trim()).every((x) => /^(string|number|boolean|bigint)$/.test(x) || /^'[^']*'$/.test(x));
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
