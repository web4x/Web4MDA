import { Container } from './Container.js';
import { Model } from './Model.js';
import { Unit } from './Unit.js';

export class Component extends Container {
  constructor() {
    super();
  }

  static get typeArguments() {
    return { Container: [Unit] };
  }
}
