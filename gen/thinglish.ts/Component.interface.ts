import { Model } from './Model.class.js';
import { Tree } from './Tree.interface.js';

export abstract class Component extends Tree {
  constructor() {
    super();
  }

  abstract init(model: Model): this;

  abstract get isInitialized(): boolean;
}
