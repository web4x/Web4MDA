import { Tree } from './Tree.js';

export class Container extends Tree {
  constructor() {
    super();
  }

  static get typeParameters() {
    return ['T'];
  }
}
