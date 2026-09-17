import { Interface } from './Interface.js';
import { Model } from './Model.js';
import { Unit } from './Unit.js';

export class UcpUnit {
  model = {};
  initialized = false;
  constructor() {}

  static get implements() {
    return [Unit];
  }

  static get typeArguments() {
    return {};
  }

  init(model = this.defaultModel()) {
    this.model = model;
    this.initialized = true;
    return this;
  }

  get isInitialized() {
    return this.initialized;
  }

  get uuid() {
    return this.model.uuid ?? '';
  }

  get unit() {
    return this.model;
  }

  defaultModel() {
    return {};
  }
}
