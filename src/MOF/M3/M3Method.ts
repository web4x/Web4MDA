import { MethodModel } from '../../MethodModel.js';
import type { Init } from '../../Model.js';
import { M3Element } from './M3Element.js';

/**
 * M3 — the class of methods. A method is modelled once (MethodModel: uuid, name, parameters, returnType,
 * body, static, getter); its instances are the M2 method concepts, which create themselves through `instantiate`.
 */
export class M3Method extends M3Element<MethodModel> {
  constructor() {
    super();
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
