import { Unit } from './Unit.interface.js';

export class Model extends Unit {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static companionKeyOf(end) {
    return `${end}Components`;
  }

  toJSON() {
    const derived = Reflect.get(this.constructor, 'derivedEnds') ?? {}; // spec/model-json.md rule C (oopPO ruling 3 (ii)): a DERIVED end is never stored
    return Object.fromEntries(Object.entries(this).filter(([key]) => !(key in derived)).flatMap(([key, value]) => { // BY REFERENCE (spec/model-json.md Storage form): a referenced unit / Ior / IOR part answers for itself
      const stored = Array.isArray(value) ? value.map((v) => v?.toReference?.() ?? v) : (value?.toReference?.() ?? value);
      const components = Array.isArray(value) ? value.map((v) => v?.componentsJSON ?? []) : (value?.componentsJSON ?? []);
      return components.flat().length > 0 ? [[key, stored], [Model.companionKeyOf(key), components]] : [[key, stored]]; // ior.md rule 6: tagged components NEXT TO the IOR string, never dropped
    }));
  }

  init(json) {
    const plain = { ...json };
    const seen = new Set();
    for (let k = this.constructor; k !== Model && k !== null; k = Object.getPrototypeOf(k)) {
      const own = Object.getOwnPropertyDescriptor(k, 'referenceEnds');
      const ends = own === undefined || own.get === undefined ? {} : own.get.call(k);
      for (const key of Object.keys(ends)) {
        const target = Reflect.get(ends, key);
        const value = Reflect.get(plain, key);
        const unset = seen.has(key) || value === undefined || value === null || (Array.isArray(value) && value.length === 0); // R3: a null 0..1 end is ABSENT — never rebuilt into an empty instance
        seen.add(key);
        if (unset) continue;
        if (typeof target === 'string') throw new Error(target);
        const read = Reflect.get(target, 'fromReference'); // BY REFERENCE (R3 s2): the referenced class reads its own stored form
        const components = Reflect.get(plain, Model.companionKeyOf(key)); // ior.md rule 6: tagged components stored NEXT TO an IOR string
        Reflect.deleteProperty(plain, Model.companionKeyOf(key));
        const rebuilt = (Array.isArray(value) ? value : [value]).map((stored, i) => {
          if (stored instanceof target) return stored;
          const back = typeof read === 'function' ? read.call(target, stored, Array.isArray(value) && Array.isArray(components) ? components[i] : components) : undefined;
          if (back !== undefined) return back;
          const held = Reflect.get(Object(stored), 'heldUnits');
          if (Array.isArray(held) && held.length > 0) throw new Error(`${this.constructor.name}.${key}: the stored ${target.name} holds ${held.length} unit(s) - rehydrating it by value would drop them, refused (spec/model-json.md AC12)`);
          if (Reflect.get(Object(stored), 'initialized') === false) return new target();
          return new target().init(Reflect.get(Object(stored), 'model'));
        });
        Reflect.set(plain, key, Array.isArray(value) ? rebuilt : rebuilt[0]);
      }
    }
    Object.assign(this, plain);
    return this;
  }

  static isModelClass(c) {
    return typeof c === 'function' && c.prototype instanceof Model;
  }
}
