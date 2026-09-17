import { Interface } from './Interface.class.js';
import { Model } from './Model.class.js';
import { Unit } from './Unit.interface.js';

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
