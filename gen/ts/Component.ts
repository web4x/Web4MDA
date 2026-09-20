import { Model } from './Model.js';
import { Tree } from './Tree.js';

export abstract class Component extends Tree {
  constructor() {
    super();
  }

  abstract init(json?: Model | object): this;

  abstract get isInitialized(): boolean;
}
