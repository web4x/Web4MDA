import { Unit } from './Unit.js';

/**
 * Writable<M, K> — K when M[K] is a data attribute (assignable), never when it is read-only, i.e. a derived getter
 * such as `ClassModel.superclass`: getters are not data and are not in a model's JSON.
 */
export type Writable<M, K extends keyof M> = (<T>() => T extends { [Q in K]: M[K] } ? 1 : 2) extends <T>() => T extends { -readonly [Q in K]: M[K] } ? 1 : 2 ? K : never;

/**
 * Json<M> — the plain-JSON form of a model class M: exactly its data attributes (every non-function, writable key),
 * typed. Derived from the class, never listed by hand: adding an attribute to an XModel adds it here. A type alias
 * is erased at build — it is a name for a type, not code (radical-oop §2 refinement, surfaced to oopPO 2026-09-18).
 */
export type Json<M> = { [K in keyof M as M[K] extends (...a: never[]) => unknown ? never : Writable<M, K>]: M[K] };

/**
 * Optional<M, K> — K when attribute K of M has a MEANINGFUL default and may be left out of a JSON: the centrally
 * defaulted keys (`Defaults.defaulted`: uuid, displayName, icon, badge, description), and every boolean, array or
 * record (`false`, `[]`, `{}` mean "none"). A string attribute has no meaningful empty — a file without a path, a
 * class without a level — so it is required. (spec/model-json.md AC1 + AC7)
 */
export type Optional<M, K extends keyof M> = K extends DefaultedKey ? K : M[K] extends boolean | readonly unknown[] | Record<string, readonly unknown[]> ? K : never;

/**
 * Init<M> — what `init` accepts: the required attributes of Json<M>, and the optional ones as optional. An unknown
 * key, a wrong type, or a missing required attribute is a compile error; an omitted optional one keeps its default.
 */
export type Init<M> = { [K in keyof Json<M> as K extends Optional<M, K> ? never : K]: Json<M>[K] } & { [K in keyof Json<M> as K extends Optional<M, K> ? K : never]?: Json<M>[K] };

/** The keys `Defaults` owns a default for (kept in step with `Defaults.defaulted` by the model-json gate). */
export type DefaultedKey = 'uuid' | 'displayName' | 'icon' | 'badge' | 'description';

/**
 * Reference — how ONE reference end of a model rehydrates (spec/model-json.md "Typed references", AC12 + the 2026-10-06
 * polymorphism amendment): the component class to rebuild it as, or a sentence naming why `init` REFUSES it. Resolved at
 * GENERATION time by the catalog and rendered into each XModel as `static get references()` (ruling 75c82049).
 */
export type Reference = (new () => { init(json?: unknown): unknown }) | string;

/**
 * Model — the abstract base of every class's model (spec/radical-oop.md §3), and a Unit (spec/ucp.md):
 * every model has a uuid. The model IS the scenario-unit data of an object. Before `init()` an object holds
 * the empty JSON `{}` — typed `Partial<Model>`: a model with nothing yet — and rehydrates a concrete
 * `Model` subclass through `init()`.
 *
 * spec/model-json.md (Tron): the attributes ARE the JSON. `toJSON()` returns them as a plain object; `init(json)`
 * assigns a plain object that TypeScript checks against the model's attributes (`Init<this>`): an unknown key, a
 * wrong type, or a missing attribute that has no central default is a compile error. `init(m.toJSON())` reconstructs `m`.
 */
export abstract class Model extends Unit {
  constructor() {
    super();
  }

  /** The model's attributes as plain JSON — exactly its data keys, no methods. (Body is plain ES2020: it is generated into JavaScript verbatim.) */
  toJSON(): Json<this> {
    return Object.fromEntries(Object.entries(this)) as Json<this>;
  }

  /**
   * Assigns a plain JSON typed against the attributes of this model class (defaulted ones optional); returns the model.
   * A SET reference end is rehydrated as an instance of its resolved class first (spec/model-json.md AC12, I6.5).
   */
  init(json: Init<this>): this {
    Object.assign(this, this.rehydrated(json));
    return this;
  }

  /**
   * This class's OWN reference ends (spec/model-json.md AC12): end name → the class it rehydrates as, or a refusal sentence.
   * DECLARATIVE (R4): an XModel renders only the ends it adds — generated from the catalog, never a hand table — and
   * `init` walks the class chain. The base declares none, so `Model` never imports the catalog (ruling 75c82049).
   */
  static get references(): Record<string, Reference> {
    return {};
  }

  /**
   * The JSON with every SET reference end rebuilt as a typed instance (0..n: each element). Unset (`undefined`) and empty
   * ends pass through untouched. A refusal end that is SET throws BY NAME — init never guesses a polymorphic type.
   */
  private rehydrated(json: object): object {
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

  /**
   * One stored component → an instance of `target`: a live instance is kept; its by-value JSON `{model, initialized,
   * heldUnits}` is rebuilt as `new target().init(model)` (the component builds its OWN model class). A stored component that
   * holds units is REFUSED by name: rehydrating it by value would drop them silently.
   */
  private rehydrate(key: string, target: new () => { init(json?: unknown): unknown }, stored: unknown): unknown {
    if (stored instanceof target) return stored;
    const held = Reflect.get(Object(stored), 'heldUnits');
    if (Array.isArray(held) && held.length > 0) throw new Error(`${this.constructor.name}.${key}: the stored ${target.name} holds ${held.length} unit(s) - rehydrating it by value would drop them, refused (spec/model-json.md AC12)`);
    if (Reflect.get(Object(stored), 'initialized') === false) return new target();
    return new target().init(Reflect.get(Object(stored), 'model'));
  }
}
