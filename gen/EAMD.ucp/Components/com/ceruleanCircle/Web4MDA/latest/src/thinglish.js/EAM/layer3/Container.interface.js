import { Tree } from './Tree.interface.js';

export class Container extends Tree {
  constructor() {
    super();
  }

  static get typeParameters() {
    return ['T'];
  }

  get children() {
    throw new Error('Container.children: interface member');
  }
}
