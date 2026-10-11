import { Model } from './Model.js';
import { Tree } from './Tree.js';

export class Component extends Tree {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }

  static get component() {
    return 'Web4MDA';
  }
}
