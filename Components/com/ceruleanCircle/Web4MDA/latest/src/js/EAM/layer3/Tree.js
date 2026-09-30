import { Interface } from '../layer2/Interface.js';

export class Tree extends Interface {
  constructor() {
    super();
  }

  static get typeParameters() {
    return ['C'];
  }
}
