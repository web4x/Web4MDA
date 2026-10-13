import { Interface } from './Interface.js';
import { ClassModel } from '../layer3/ClassModel.js';
import { Model } from '../layer3/Model.js';
import type { Authority } from '../layer3/Authority.js';

/** A class's declared interfaces (`static get implements()`). */
export type Interfaces = Array<typeof Interface>;

/** A class's declared template bindings (`static get typeArguments()`): template name → type arguments. */
export type Bindings = Record<string, Array<abstract new () => object>>;

/** A concrete model class the framework can instantiate. */
export type ModelClass = new () => Model;

/**
 * Mof — the MOF model of a loaded class, initialized by the framework after the class code loads
 * (spec/model-json.md R4/R5, Tron: "the framework carries the boilerplate"). Every class DECLARES only what it
 * adds — `static get implements()`, `static get typeArguments()` — and never inspects its super; `Mof.of(ctor)`
 * walks the prototype chain over the classes' OWN declarations and unions them: the cumulative `implements` set,
 * the merged `typeArguments` (a later binding of the same template wins), and the `modelClass` — the type argument
 * a class gives to a generic ANCESTOR (`{ UcpComponent: [FileModel] }`, `{ M3Element: [ClassModel] }`; a binding of
 * an interface such as `Container` is not a model) — which `UcpUnit.init(json)` reads to build the right model. Computed
 * once per class and cached; nothing here reaches the catalog or a store (self-description of loaded code only).
 */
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

  /** The MOF model of a class — initialized on first ask, then the same object forever. */
  static of(ctor: object): Mof {
    const cached = Mof.cache.get(ctor);
    if (cached !== undefined) return cached;
    const mof = new Mof().initialize(ctor);
    Mof.cache.set(ctor, mof);
    return mof;
  }

  /**
   * A class REGISTERS itself when its code loads (`UcpUnit.start()`), by name — the only thing a class knows about
   * itself before anything else is known. Nothing is fetched here: registration is a push, so the `type()` accessor
   * later consults no catalog, no store and no file (spec/bootstrap.md rule 7).
   */
  static register(ctor: object): void {
    Mof.loaded.set(Mof.key(Mof.namespaceOf(ctor), String(Reflect.get(ctor, 'name') ?? '')), ctor); // <namespace>.<Name> (spec/ior.md rule 9): twins never collide
  }

  /** The registry key of a class: `<namespace>.<Name>`, the bare name only in the root namespace (spec/ior.md rule 9). */
  static key(namespace: string, name: string): string {
    return namespace === '' ? name : `${namespace}.${name}`;
  }

  private static namespaceOf(ctor: object): string {
    const own = Object.getOwnPropertyDescriptor(ctor, 'namespace')?.get; // the class's OWN generated getter: an inherited parent's namespace is never borrowed
    return own === undefined ? '' : String(own.call(ctor));
  }

  /** The loaded class under that registry key (`Mof.key(namespace, name)`), if its code has run. */
  static loadedClass(name: string): object | undefined {
    return Mof.loaded.get(name);
  }
  /**
   * The ONE loaded class with that NAME, whatever its namespace (P2a, oopPO L2): a caller that cannot import the class
   * (an import cycle) asks by name and never spells a namespace. Twins → the named error listing both namespaces, never
   * a guess; none loaded → `undefined` (a state, not an error) — the caller names its own refusal.
   */
  static loadedClassNamed(name: string): object | undefined {
    const keys = [...Mof.loaded.keys()].filter((key) => key === name || key.endsWith(`.${name}`)); // asked by NAME: no namespace is spelled by the caller (P2a, oopPO L2)
    if (keys.length > 1) throw new Error(`Mof.loadedClassNamed: '${name}' is ambiguous — loaded in ${keys.map((key) => (key === name ? '(root)' : key.slice(0, -name.length - 1))).join(' and ')} (twins, rule 9): never guessed`);
    return keys.length === 1 ? Mof.loaded.get(keys[0] ?? '') : undefined; // absence is a state (not loaded yet): the CALLER names its refusal
  }

  /**
   * The ONE component INCORPORATING a model (plan 2026-10-11-namespace-root-and-component-typed-iors.md ruling 4) — DERIVED
   * here only, from each loaded class's OWN `static get incorporates()` mark: a typed class reference, never a name built
   * from the model's name; an inherited copy is no second binder. None or more than one → the named error; a mark that
   * disagrees with the class's own `UcpComponent<X>` binding → the named error. The answer types a stored model's IOR (P4).
   */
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

  /**
   * OPENS the ONE store (spec/ior.md rule 8): the store registers itself, as a class does. The SAME store again is a
   * no-op; a DIFFERENT store while one is open is the named error — never two.
   */
  static open(store: Authority): void {
    if (Mof.opened !== undefined && Mof.opened !== store) throw new Error('Mof.open: a store is already open — ONE store (rule 8)');
    Mof.opened = store;
  }

  /** The open store, if any (spec/ior.md rule 8). */
  static get store(): Authority | undefined {
    return Mof.opened;
  }

  /** Closes the open store (test isolation, spec/ior.md rule 8). */
  static close(): void {
    Mof.opened = undefined;
  }

  /**
   * ATTACHES a `ClassModel` to the loaded class of that name, so the model REACHES the class instead of sitting
   * unattached in a catalog (rule 7). Answers whether a class of that name was loaded to receive it.
   */
  static attach(name: string, classModel: ClassModel): boolean {
    const ctor = Mof.loaded.get(Mof.key(classModel.namespace, name));
    if (ctor === undefined) return false;
    Mof.of(ctor).classModel = classModel;
    return true;
  }

  /** Walks the chain from its root to `ctor`, unioning each class's OWN declarations. */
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

  /** A class's OWN static getter value — never an inherited one, so nothing is counted twice. */
  private own(c: object, key: string): unknown {
    const descriptor = Object.getOwnPropertyDescriptor(c, key);
    return descriptor?.get === undefined ? undefined : descriptor.get.call(c);
  }
}
