import { Interface } from './Interface.class.js';
import { Model } from './Model.class.js';

export class Mof {
  static cache = new WeakMap();
  implements = [];
  typeArguments = {};
  modelClass = undefined;
  constructor() {}

  static of(ctor) {
    const cached = Mof.cache.get(ctor);
    if (cached !== undefined) return cached;
    const mof = new Mof().initialize(ctor);
    Mof.cache.set(ctor, mof);
    return mof;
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
