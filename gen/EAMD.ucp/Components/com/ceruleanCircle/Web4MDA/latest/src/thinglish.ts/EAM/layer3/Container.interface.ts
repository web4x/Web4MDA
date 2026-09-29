import { Tree } from './Tree.interface.js';

export abstract class Container<T> extends Tree {
  constructor() {
    super();
  }

  static get typeParameters(): string[] {
    return ['T'];
  }

  abstract get children(): T[];
}
