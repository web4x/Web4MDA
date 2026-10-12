import { Model } from './Model.class.js';
import { Tree } from './Tree.interface.js';

export class Component extends Tree {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  init(json) {
    throw new Error('Component.init: interface member');
  }

  get isInitialized() {
    throw new Error('Component.isInitialized: interface member');
  }
}
