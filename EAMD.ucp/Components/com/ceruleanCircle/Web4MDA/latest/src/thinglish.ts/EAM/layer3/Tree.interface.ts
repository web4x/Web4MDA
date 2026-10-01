import { Interface } from '../layer2/Interface.class.js';

export abstract class Tree<C extends Tree<any> = Tree<any>> extends Interface {
  constructor() {
    super();
  }

  static get typeParameters(): string[] {
    return ['C'];
  }

  abstract get parent(): Tree | undefined;

  abstract get children(): readonly C[];
}
