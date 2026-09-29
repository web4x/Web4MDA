import { Interface } from '../layer2/Interface.class.js';

export class Tree extends Interface {
  constructor() {
    super();
  }

  get parent() {
    throw new Error('Tree.parent: interface member');
  }
}
