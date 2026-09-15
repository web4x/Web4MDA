import { Container } from './Container.interface.js';

export abstract class Tree extends Container<Tree> {
  constructor() {
    super();
  }

  static get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { Container: [Tree] };
  }

  abstract get parent(): Tree | undefined;
}
