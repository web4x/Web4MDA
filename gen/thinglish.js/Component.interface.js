import { Container } from './Container.interface.js';
import { Model } from './Model.class.js';
import { Unit } from './Unit.interface.js';

export class Component extends Container {
  constructor() {
    super();
  }

  static get typeArguments() {
    return { Container: [Unit] };
  }

  init(model) {
    throw new Error('Component.init: interface member');
  }

  get isInitialized() {
    throw new Error('Component.isInitialized: interface member');
  }
}
