import { Interface } from './Interface.class.js';

export abstract class Tree extends Interface {
  constructor() {
    super();
  }

  abstract get parent(): Tree | undefined;

  abstract get children(): Tree[];
}
