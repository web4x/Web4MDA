import { AttributeModel } from '../../AttributeModel.js';
import type { Init } from '../../Model.js';
import { M3Element } from './M3Element.js';

/**
 * M3 — the class of attributes. An attribute is modelled once (AttributeModel: uuid, name, type,
 * visibility, initializer, override) and looks different in every language; its instances are the
 * M2 attribute concepts (language-independent and per language) — each constructed like any class, `new M2X().init(model?)` (no factory, spec/mof-self.md AC1).
 */
export class M3Attribute extends M3Element<AttributeModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { M3Element: [AttributeModel] };
  }

  protected override defaults(): Init<AttributeModel> {
    return {
      name: 'M3Attribute',
      type: '',
      visibility: 'public',
      initializer: '',
    };
  }
}

M3Attribute.start();
