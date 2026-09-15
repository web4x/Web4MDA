import { Container } from './Container.interface.js';
import { Model } from './Model.class.js';
import { Unit } from './Unit.interface.js';

export abstract class Component extends Container<Unit> {
  constructor() {
    super();
  }

  static get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { Container: [Unit] };
  }

  abstract init(model: Model): this;

  abstract get isInitialized(): boolean;
}
