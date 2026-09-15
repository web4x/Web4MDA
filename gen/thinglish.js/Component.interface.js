import { Interface } from './Interface.class.js';
import { Model } from './Model.class.js';

export class Component extends Interface {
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
