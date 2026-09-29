import { Tree } from './Tree.js';

export abstract class Container<T> extends Tree {
  constructor() {
    super();
  }

  static get typeParameters(): string[] {
    return ['T'];
  }

  abstract get children(): T[];
}
