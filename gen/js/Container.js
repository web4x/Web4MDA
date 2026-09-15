import { Interface } from './Interface.js';

export class Container extends Interface {
  constructor() {
    super();
  }

  static get typeParameters() {
    return ['T'];
  }
}
