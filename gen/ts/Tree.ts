import { Interface } from './Interface.js';

export abstract class Tree extends Interface {
  constructor() {
    super();
  }

  abstract get parent(): Tree | undefined;

  abstract get children(): Tree[];
}
