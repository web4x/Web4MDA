import { Model } from './Model.class.js';
import { Tree } from './Tree.interface.js';

export class Component extends Tree {
  constructor() {
    super();
  }

  init(model) {
    throw new Error('Component.init: interface member');
  }

  get isInitialized() {
    throw new Error('Component.isInitialized: interface member');
  }
}
