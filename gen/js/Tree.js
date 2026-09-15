import { Container } from './Container.js';

export class Tree extends Container {
  constructor() {
    super();
  }

  static get typeArguments() {
    return { Container: [Tree] };
  }
}
