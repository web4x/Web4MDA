import { Interface } from './Interface.class.js';
import { Model } from './Model.class.js';

export abstract class Component extends Interface {
  constructor() {
    super();
  }

  abstract init(model: Model): this;

  abstract get isInitialized(): boolean;
}
