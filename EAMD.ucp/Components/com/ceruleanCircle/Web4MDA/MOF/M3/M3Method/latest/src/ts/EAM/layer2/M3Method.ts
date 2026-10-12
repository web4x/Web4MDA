import { MethodModel } from '../../../../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Element } from '../../../../../../latest/src/ts/EAM/layer2/M3Element.js';

/**
 * M3 — the class of methods. A method is modelled once (MethodModel: uuid, name, parameters, returnType,
 * body, static, getter); its instances are the M2 method concepts — each constructed like any class, `new M2X().init(model?)` (no factory, spec/mof-self.md AC1).
 */
export class M3Method extends M3Element<MethodModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3.M3Method';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { M3Element: [MethodModel] };
  }

  protected override defaults(): Init<MethodModel> {
    return {
      name: 'M3Method',
      returnType: '',
      visibility: 'public',
    };
  }
}

M3Method.start();
