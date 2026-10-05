import { MethodModel } from '../../../../../../../../latest/src/js/EAM/layer3/MethodModel.js';
import { M3Element } from '../../../../../../M3Element/latest/src/js/EAM/layer2/M3Element.js';

export class M3Method extends M3Element {
  constructor() {
    super();
  }

  static get typeArguments() {
    return { M3Element: [MethodModel] };
  }

  defaults() {
    return {
      name: 'M3Method',
      returnType: '',
      visibility: 'public',
    };
  }
}

M3Method.start();
