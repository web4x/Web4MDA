import { Model } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { AttributeModel } from '../../../../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { M3Attribute } from '../../../../../../../M3/M3Attribute/latest/src/ts/EAM/layer2/M3Attribute.js';

/**
 * M2 — an attribute, language-independent (the PIM of an attribute): uuid, name, type, visibility,
 * initializer, override. The per-language attribute classes extend THIS and render it in their syntax.
 * An instance of M3Attribute.
 */
export class M2AbstractAttribute extends UcpComponent<AttributeModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractAttribute';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [AttributeModel] };
  }

  get attribute(): AttributeModel {
    return this.model instanceof AttributeModel ? this.model : new AttributeModel();
  }

  /** The type a diagram SHOWS (spec/puml.md rule 1): the declared type, else the primitive its initializer literal derives; '' when none. */
  get notationType(): string {
    const a = this.attribute;
    if (a.type !== '') return a.type;
    const v = a.initializer.trim();
    if (/^(['"`])[\s\S]*\1$/.test(v)) return 'string';
    if (v === 'true' || v === 'false') return 'boolean';
    if (/^-?\d+n$/.test(v)) return 'bigint';
    if (/^-?\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(v)) return 'number';
    return '';
  }

  /** Convention 10 (R4): the attribute is EXPLICITLY typed and its type is PRIMITIVE — string, number, boolean, bigint, or a union of those and string literals. */
  get isPrimitive(): boolean {
    const t = this.attribute.type.trim();
    return t !== '' && t.split('|').map((x) => x.trim()).every((x) => /^(string|number|boolean|bigint)$/.test(x) || /^'[^']*'$/.test(x));
  }

  /** The attribute as a language-independent fact: `name[: type][ = initializer]`. */
  toSource(): string {
    const a = this.attribute;
    return `${a.name}${a.type === '' ? '' : `: ${a.type}`}${a.initializer === '' ? '' : ` = ${a.initializer}`}`;
  }

  /** The model this component INCORPORATES — the ONE authored mark of the model → component map (plan 2026-10-11 ruling 4). */
  static get incorporates(): typeof AttributeModel {
    return AttributeModel; // the ONE authored mark (plan 2026-10-11 ruling 4): a stored AttributeModel unit is typed by THIS component
  }

}

M2AbstractAttribute.start();
