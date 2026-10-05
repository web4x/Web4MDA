import { MethodModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/MethodModel.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { M3Element } from '../../../../../../M3Element/latest/src/thinglish.ts/EAM/layer2/M3Element.class.js';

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
