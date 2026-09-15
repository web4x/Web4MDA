import { Interface } from './Interface.class.js';

export class Container extends Interface {
  constructor() {
    super();
  }

  static get typeParameters() {
    return ['T'];
  }

  get children() {
    throw new Error('Container.children: interface member');
  }
}
