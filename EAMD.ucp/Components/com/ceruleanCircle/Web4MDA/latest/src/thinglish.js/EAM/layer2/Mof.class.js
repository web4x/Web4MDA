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

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static of(ctor) {
    const cached = Mof.cache.get(ctor);
    if (cached !== undefined) return cached;
    const mof = new Mof().initialize(ctor);
    Mof.cache.set(ctor, mof);
    return mof;
  }

  static register(ctor) {
    Mof.loaded.set(Mof.key(Mof.namespaceOf(ctor), String(Reflect.get(ctor, 'name') ?? '')), ctor); // <namespace>.<Name> (spec/ior.md rule 9): twins never collide
  }

  static key(namespace, name) {
    return namespace === '' ? name : `${namespace}.${name}`;
  }

  static namespaceOf(ctor) {
    const own = Object.getOwnPropertyDescriptor(ctor, 'namespace')?.get; // the class's OWN generated getter: an inherited parent's namespace is never borrowed
    return own === undefined ? '' : String(own.call(ctor));
  }

  static loadedClass(name) {
    return Mof.loaded.get(name);
  }

  static loadedClassNamed(name) {
    const keys = [...Mof.loaded.keys()].filter((key) => key === name || key.endsWith(`.${name}`)); // asked by NAME: no namespace is spelled by the caller (P2a, oopPO L2)
    if (keys.length > 1) throw new Error(`Mof.loadedClassNamed: '${name}' is ambiguous — loaded in ${keys.map((key) => (key === name ? '(root)' : key.slice(0, -name.length - 1))).join(' and ')} (twins, rule 9): never guessed`);
    return keys.length === 1 ? Mof.loaded.get(keys[0] ?? '') : undefined; // absence is a state (not loaded yet): the CALLER names its refusal
  }

  static incorporating(model) {
    const marked = [...Mof.loaded.values()].filter((c) => Mof.of(c).own(c, 'incorporates') === model); // the OWN typed mark only (plan 2026-10-11 ruling 4): an inherited copy is no second binder, a NAME never decides
    const name = String(Reflect.get(model, 'name') ?? '');
    if (marked.length === 0) throw new Error(`Mof.incorporating: no loaded component incorporates '${name}' — ONE authored mark per model (ruling 4), never a name convention`);
    if (marked.length > 1) throw new Error(`Mof.incorporating: '${name}' is incorporated by ${marked.length} components (${marked.map((c) => String(Reflect.get(c, 'name') ?? '')).join(', ')}) — ONE authored mark per model (ruling 4)`);
    const component = marked[0] ?? {};
    const bound = Mof.of(component).modelClass;
    if (bound !== model) throw new Error(`Mof.incorporating: ${String(Reflect.get(component, 'name') ?? '')} marks '${name}' but binds '${String(Reflect.get(bound ?? {}, 'name') ?? '')}' — the mark must equal the binding (ruling 4)`);
    return component;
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
    const ctor = Mof.loaded.get(Mof.key(classModel.namespace, name));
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
