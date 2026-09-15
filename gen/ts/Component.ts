import { Interface } from './Interface.js';
import { Model } from './Model.js';

export abstract class Component extends Interface {
  constructor() {
    super();
  }

  abstract init(model: Model): this;

  abstract get isInitialized(): boolean;
}
