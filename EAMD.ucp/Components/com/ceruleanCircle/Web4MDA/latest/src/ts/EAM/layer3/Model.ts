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
 * defaulted keys (`Defaults.defaulted`: uuid, displayName, icon, badge, description, version, position), and every boolean, array or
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
export type DefaultedKey = 'uuid' | 'displayName' | 'icon' | 'badge' | 'description' | 'version' | 'position';

/** A JSON value, recursively — what `toJSON()` produces and a scenario unit carries (oopPO ruling 1, R4 STATE (B)). */
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };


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

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  /**
   * The ONE owner of the companion key (spec/model-json.md A1-owner, AC12d): the name under which an end's tagged IOR
   * components travel BESIDE its IOR string (ior.md rule 6). Every writer and reader asks this; none spells the suffix.
   */
  static companionKeyOf(end: string): string {
    return `${end}Components`;
  }

  /** The model's attributes as plain JSON — exactly its data keys, no methods. (Body is plain ES2020: it is generated into JavaScript verbatim.) */
  toJSON(): Json<this> {
    const derived = Reflect.get(this.constructor, 'derivedEnds') ?? {}; // spec/model-json.md rule C (oopPO ruling 3 (ii)): a DERIVED end is never stored
    return Object.fromEntries(Object.entries(this).filter(([key]) => !(key in derived)).flatMap(([key, value]) => { // BY REFERENCE (spec/model-json.md Storage form): a referenced unit / Ior / IOR part answers for itself
      const stored = Array.isArray(value) ? value.map((v) => v?.toReference?.() ?? v) : (value?.toReference?.() ?? value);
      const components = Array.isArray(value) ? value.map((v) => v?.componentsJSON ?? []) : (value?.componentsJSON ?? []);
      return components.flat().length > 0 ? [[key, stored], [Model.companionKeyOf(key), components]] : [[key, stored]]; // ior.md rule 6: tagged components NEXT TO the IOR string, never dropped
    })) as Json<this>;
  }


  /**
   * Assigns a plain JSON typed against the attributes of this model class (defaulted ones optional); returns the model.
   * A SET reference end is first rebuilt as a typed instance (spec/model-json.md "Typed references", AC12 + the 2026-10-06
   * polymorphism amendment). Each XModel declares its OWN ends as a generated `static get referenceEnds()` (end → the class
   * to rebuild as, or a refusal sentence), RESOLVED AT GENERATION TIME by the catalog — so `Model` never imports the
   * catalog (ruling 75c82049); `init` walks the class chain (R4: declarative, the nearest declaration of an end wins).
   * A by-value component `{model, initialized, heldUnits}` becomes `new Target().init(model)` (it builds its OWN model
   * class); a live instance is kept; a set refusal end, or a stored component holding units, throws BY NAME.
   */
  init(json: Init<this>): this {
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

  /** Is `c` a loaded class whose instances are models (ruling D: Model extends Unit) — the typed guard that makes `new` legal. */
  static isModelClass(c: unknown): c is new () => Model {
    return typeof c === 'function' && c.prototype instanceof Model;
  }
}
