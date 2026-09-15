import { Container } from './Container.interface.js';

export class Tree extends Container {
  constructor() {
    super();
  }

  static get typeArguments() {
    return { Container: [Tree] };
  }

  get parent() {
    throw new Error('Tree.parent: interface member');
  }
}
