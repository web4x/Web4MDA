import { Model } from './Model.class.js';
import { Tree } from './Tree.interface.js';

export abstract class Component extends Tree {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  abstract init(json?: Model | object): this;

  abstract get isInitialized(): boolean;
}
