import { Interface } from './Interface.class.js';
import { ClassModel } from '../layer3/ClassModel.class.js';
import { Model } from '../layer3/Model.class.js';

export class Mof {
  static cache = new WeakMap();
  static loaded = new Map();
  static opened = undefined;
  implements = [];
  typeArguments = {};
  modelClass = undefined;
  classModel = undefined;
  constructor() {}

  static of(ctor) {
    const cached = Mof.cache.get(ctor);
    if (cached !== undefined) return cached;
    const mof = new Mof().initialize(ctor);
    Mof.cache.set(ctor, mof);
    return mof;
  }

  static register(ctor) {
    Mof.loaded.set(String(Reflect.get(ctor, 'name') ?? ''), ctor);
  }

  static loadedClass(name) {
    return Mof.loaded.get(name);
  }

  static open(store) {
    if (Mof.opened !== undefined && Mof.opened !== store) throw new Error('Mof.open: a store is already open — ONE store (rule 8)');
    Mof.opened = store;
  }

  static get store() {
    return Mof.opened;
  }

  static close() {
    Mof.opened = undefined;
  }

  static attach(name, classModel) {
    const ctor = Mof.loaded.get(name);
    if (ctor === undefined) return false;
    Mof.of(ctor).classModel = classModel;
    return true;
  }

  initialize(ctor) {
    const chain = [ctor];
    let c = Object.getPrototypeOf(ctor);
    while (c !== Function.prototype) {
      chain.unshift(c);
      c = Object.getPrototypeOf(c);
    }
    const names = chain.map((x) => String(Reflect.get(x, 'name') ?? ''));
    for (const [depth, x] of chain.entries()) {
      const declared = (this.own(x, 'implements') ?? []);
      for (const i of declared) if (!this.implements.includes(i)) this.implements.push(i);
      const bindings = (this.own(x, 'typeArguments') ?? {});
      for (const [template, args] of Object.entries(bindings)) {
        this.typeArguments[template] = args;
        if (names.slice(0, depth).includes(template)) this.modelClass = args[0]; // a binding of an ancestor: the model
      }
    }
    return this;
  }

  own(c, key) {
    const descriptor = Object.getOwnPropertyDescriptor(c, key);
    return descriptor?.get === undefined ? undefined : descriptor.get.call(c);
  }
}
