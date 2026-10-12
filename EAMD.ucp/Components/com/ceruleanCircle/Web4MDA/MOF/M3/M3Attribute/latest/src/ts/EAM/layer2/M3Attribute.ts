import { AttributeModel } from '../../../../../../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Element } from '../../../../../../latest/src/ts/EAM/layer2/M3Element.js';

/**
 * M3 — the class of attributes. An attribute is modelled once (AttributeModel: uuid, name, type,
 * visibility, initializer, override) and looks different in every language; its instances are the
 * M2 attribute concepts (language-independent and per language) — each constructed like any class, `new M2X().init(model?)` (no factory, spec/mof-self.md AC1).
 */
export class M3Attribute extends M3Element<AttributeModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute';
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
