import { Interface } from './Interface.class.js';
import { ClassModel } from '../layer3/ClassModel.class.js';
import { Model } from '../layer3/Model.class.js';
import type { Authority } from '../layer3/Authority.interface.js';

export type Interfaces = Array<typeof Interface>;

export type Bindings = Record<string, Array<abstract new () => object>>;

export type ModelClass = new () => Model;

export class Mof {
  private static readonly cache: WeakMap<object, Mof> = new WeakMap();
  private static readonly loaded: Map<string, object> = new Map();
  private static opened: Authority | undefined = undefined;
  implements: Interfaces = [];
  typeArguments: Bindings = {};
  modelClass: ModelClass | undefined = undefined;
  classModel: ClassModel | undefined = undefined;
  constructor() {}

  static get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static of(ctor: object): Mof {
    const cached = Mof.cache.get(ctor);
    if (cached !== undefined) return cached;
    const mof = new Mof().initialize(ctor);
    Mof.cache.set(ctor, mof);
    return mof;
  }

  static register(ctor: object): void {
    Mof.loaded.set(Mof.key(Mof.namespaceOf(ctor), String(Reflect.get(ctor, 'name') ?? '')), ctor); // <namespace>.<Name> (spec/ior.md rule 9): twins never collide
  }

  static key(namespace: string, name: string): string {
    return namespace === '' ? name : `${namespace}.${name}`;
  }

  private static namespaceOf(ctor: object): string {
    const own = Object.getOwnPropertyDescriptor(ctor, 'namespace')?.get; // the class's OWN generated getter: an inherited parent's namespace is never borrowed
    return own === undefined ? '' : String(own.call(ctor));
  }

  static loadedClass(name: string): object | undefined {
    return Mof.loaded.get(name);
  }

  static loadedClassNamed(name: string): object | undefined {
    const keys = [...Mof.loaded.keys()].filter((key) => key === name || key.endsWith(`.${name}`)); // asked by NAME: no namespace is spelled by the caller (P2a, oopPO L2)
    if (keys.length > 1) throw new Error(`Mof.loadedClassNamed: '${name}' is ambiguous — loaded in ${keys.map((key) => (key === name ? '(root)' : key.slice(0, -name.length - 1))).join(' and ')} (twins, rule 9): never guessed`);
    return keys.length === 1 ? Mof.loaded.get(keys[0] ?? '') : undefined; // absence is a state (not loaded yet): the CALLER names its refusal
  }

  static incorporating(model: object): object {
    const marked = [...Mof.loaded.values()].filter((c) => Mof.of(c).own(c, 'incorporates') === model); // the OWN typed mark only (plan 2026-10-11 ruling 4): an inherited copy is no second binder, a NAME never decides
    const name = String(Reflect.get(model, 'name') ?? '');
    if (marked.length === 0) throw new Error(`Mof.incorporating: no loaded component incorporates '${name}' — ONE authored mark per model (ruling 4), never a name convention`);
    if (marked.length > 1) throw new Error(`Mof.incorporating: '${name}' is incorporated by ${marked.length} components (${marked.map((c) => String(Reflect.get(c, 'name') ?? '')).join(', ')}) — ONE authored mark per model (ruling 4)`);
    const component = marked[0] ?? {};
    const bound = Mof.of(component).modelClass;
    if (bound !== model) throw new Error(`Mof.incorporating: ${String(Reflect.get(component, 'name') ?? '')} marks '${name}' but binds '${String(Reflect.get(bound ?? {}, 'name') ?? '')}' — the mark must equal the binding (ruling 4)`);
    return component;
  }

  static open(store: Authority): void {
    if (Mof.opened !== undefined && Mof.opened !== store) throw new Error('Mof.open: a store is already open — ONE store (rule 8)');
    Mof.opened = store;
  }

  static get store(): Authority | undefined {
    return Mof.opened;
  }

  static close(): void {
    Mof.opened = undefined;
  }

  static attach(name: string, classModel: ClassModel): boolean {
    const ctor = Mof.loaded.get(Mof.key(classModel.namespace, name));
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
