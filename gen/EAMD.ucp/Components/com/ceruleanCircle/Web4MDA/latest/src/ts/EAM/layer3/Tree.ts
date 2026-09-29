import { Interface } from '../layer2/Interface.js';

export abstract class Tree extends Interface {
  constructor() {
    super();
  }

  abstract get parent(): Tree | undefined;
}
