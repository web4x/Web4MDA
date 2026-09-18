import { Unit } from './Unit.interface.js';

export class Model extends Unit {
  constructor() {
    super();
  }

  toJSON() {
    return Object.fromEntries(Object.entries(this));
  }

  init(json) {
    Object.assign(this, json);
    return this;
  }
}
