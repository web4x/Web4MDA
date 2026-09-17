import { Model } from './Model.js';
import { Tree } from './Tree.js';

export abstract class Component extends Tree {
  constructor() {
    super();
  }

  abstract init(model: Model): this;

  abstract get isInitialized(): boolean;
}
