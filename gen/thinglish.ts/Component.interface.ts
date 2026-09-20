import { Model } from './Model.class.js';
import { Tree } from './Tree.interface.js';

export abstract class Component extends Tree {
  constructor() {
    super();
  }

  abstract init(json?: Model | object): this;

  abstract get isInitialized(): boolean;
}
