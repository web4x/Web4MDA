import { Interface } from './Interface.class.js';
import { ClassModel } from '../layer3/ClassModel.class.js';
import { Model } from '../layer3/Model.class.js';

export type Interfaces = Array<typeof Interface>;

export type Bindings = Record<string, Array<abstract new () => object>>;

export type ModelClass = new () => Model;

export class Mof {
  private static readonly cache: WeakMap<object, Mof> = new WeakMap();
  private static readonly loaded: Map<string, object> = new Map();
  implements: Interfaces = [];
  typeArguments: Bindings = {};
  modelClass: ModelClass | undefined = undefined;
  classModel: ClassModel | undefined = undefined;
  constructor() {}

  static of(ctor: object): Mof {
    const cached = Mof.cache.get(ctor);
    if (cached !== undefined) return cached;
    const mof = new Mof().initialize(ctor);
    Mof.cache.set(ctor, mof);
    return mof;
  }

  static register(ctor: object): void {
    Mof.loaded.set(String(Reflect.get(ctor, 'name') ?? ''), ctor);
  }

  static loadedClass(name: string): object | undefined {
    return Mof.loaded.get(name);
  }

  static attach(name: string, classModel: ClassModel): boolean {
    const ctor = Mof.loaded.get(name);
    if (ctor === undefined) return false;
    Mof.of(ctor).classModel = classModel;
    return true;
  }

  initialize(ctor: object): this {
    const chain = [ctor];
    let c = Object.getPrototypeOf(ctor) as object;
    while (c !== Function.prototype) {
      chain.unshift(c);
      c = Object.getPrototypeOf(c) as object;
    }
    const names = chain.map((x) => String(Reflect.get(x, 'name') ?? ''));
    for (const [depth, x] of chain.entries()) {
      const declared = (this.own(x, 'implements') ?? []) as Interfaces;
      for (const i of declared) if (!this.implements.includes(i)) this.implements.push(i);
      const bindings = (this.own(x, 'typeArguments') ?? {}) as Bindings;
      for (const [template, args] of Object.entries(bindings)) {
        this.typeArguments[template] = args;
        if (names.slice(0, depth).includes(template)) this.modelClass = args[0] as ModelClass; // a binding of an ancestor: the model
      }
    }
    return this;
  }

  private own(c: object, key: string): unknown {
    const descriptor = Object.getOwnPropertyDescriptor(c, key);
    return descriptor?.get === undefined ? undefined : descriptor.get.call(c);
  }
}
