import { Model } from '../../Model.js';
import { AttributeModel } from '../../AttributeModel.js';
import { M3Attribute } from '../M3/M3Attribute.js';

/**
 * M2 — an attribute, language-independent (the PIM of an attribute): uuid, name, type, visibility,
 * initializer, override. The per-language attribute classes extend THIS and render it in their syntax.
 * An instance of M3Attribute.
 */
export class M2AbstractAttribute {
  private model: Model = {};
  private initialized = false;

  constructor() {}

  /** An instance of this M2 attribute, created by M3Attribute (M2 uses M3 to instantiate itself). */
  static create(model?: Model): M2AbstractAttribute {
    return new M3Attribute().init().instantiate(M2AbstractAttribute, model);
  }

  init(model: Model = new AttributeModel()): this {
    this.model = model;
    this.initialized = true;
    return this;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  get attribute(): AttributeModel {
    return this.model instanceof AttributeModel ? this.model : new AttributeModel();
  }

  get uuid(): string {
    return this.attribute.uuid;
  }

  get name(): string {
    return this.attribute.name;
  }

  /** The attribute as a language-independent fact: `name[: type][ = initializer]`. */
  toSource(): string {
    const a = this.attribute;
    return `${a.name}${a.type === '' ? '' : `: ${a.type}`}${a.initializer === '' ? '' : ` = ${a.initializer}`}`;
  }
}
