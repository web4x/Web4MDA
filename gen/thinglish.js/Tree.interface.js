import { Interface } from './Interface.class.js';

export class Tree extends Interface {
  constructor() {
    super();
  }

  get parent() {
    throw new Error('Tree.parent: interface member');
  }

  get children() {
    throw new Error('Tree.children: interface member');
  }
}
