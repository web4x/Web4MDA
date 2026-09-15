import { Interface } from './Interface.class.js';

export abstract class Container<T> extends Interface {
  constructor() {
    super();
  }

  static get typeParameters(): string[] {
    return ['T'];
  }

  abstract get children(): T[];
}
