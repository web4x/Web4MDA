import { Unit } from './Unit.interface.js';

export class Model extends Unit {
  constructor() {
    super();
  }

  toJSON() {
    return Object.fromEntries(Object.entries(this));
  }

  init(json) {
    Object.assign(this, this.rehydrated(json));
    return this;
  }

  static get references() {
    return {};
  }

  rehydrated(json) {
    let ends = Model.references;
    for (let k = this.constructor; k !== Model && k !== null; k = Object.getPrototypeOf(k)) {
      const own = Object.getOwnPropertyDescriptor(k, 'references');
      if (own !== undefined && own.get !== undefined) ends = { ...own.get.call(k), ...ends };
    }
    const plain = { ...json };
    for (const [key, target] of Object.entries(ends)) {
      const value = Reflect.get(plain, key);
      if (value === undefined || (Array.isArray(value) && value.length === 0)) continue;
      if (typeof target === 'string') throw new Error(target);
      Reflect.set(plain, key, Array.isArray(value) ? value.map((stored) => this.rehydrate(key, target, stored)) : this.rehydrate(key, target, value));
    }
    return plain;
  }

  rehydrate(key, target, stored) {
    if (stored instanceof target) return stored;
    const held = Reflect.get(Object(stored), 'heldUnits');
    if (Array.isArray(held) && held.length > 0) throw new Error(`${this.constructor.name}.${key}: the stored ${target.name} holds ${held.length} unit(s) - rehydrating it by value would drop them, refused (spec/model-json.md AC12)`);
    if (Reflect.get(Object(stored), 'initialized') === false) return new target();
    return new target().init(Reflect.get(Object(stored), 'model'));
  }
}
