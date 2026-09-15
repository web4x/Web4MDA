import { Container } from './Container.js';
import { Model } from './Model.js';
import { Unit } from './Unit.js';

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
