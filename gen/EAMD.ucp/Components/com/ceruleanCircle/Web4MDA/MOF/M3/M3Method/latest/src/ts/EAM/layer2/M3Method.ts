import { MethodModel } from '../../../../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M3Element } from '../../../../../../../../latest/src/ts/EAM/layer2/M3Element.js';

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

M3Method.start();
