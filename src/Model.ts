import { Unit } from './Unit.js';

/**
 * Json<M> — the plain-JSON form of a model class M: exactly its data attributes (every non-function key), typed.
 * Derived from the class, never listed by hand: adding an attribute to an XModel adds it here. A type alias is
 * erased at build — it is a name for a type, not code (radical-oop §2 refinement, surfaced to oopPO 2026-09-18).
 */
export type Json<M> = { [K in keyof M as M[K] extends (...a: never[]) => unknown ? never : K]: M[K] };

/**
 * Model — the abstract base of every class's model (spec/radical-oop.md §3), and a Unit (spec/ucp.md):
 * every model has a uuid. The model IS the scenario-unit data of an object. Before `init()` an object holds
 * the empty JSON `{}` — typed `Partial<Model>`: a model with nothing yet — and rehydrates a concrete
 * `Model` subclass through `init()`.
 *
 * spec/model-json.md (Tron): the attributes ARE the JSON. `toJSON()` returns them as a plain object; `init(json)`
 * assigns a plain object that TypeScript checks against ALL the model's attributes (`Json<this>`): an unknown
 * key, a wrong type or a missing attribute is a compile error. `init(m.toJSON())` reconstructs `m`.
 */
export abstract class Model extends Unit {
  constructor() {
    super();
  }

  /** The model's attributes as plain JSON — exactly its data keys, no methods. (Body is plain ES2020: it is generated into JavaScript verbatim.) */
  toJSON(): Json<this> {
    return Object.fromEntries(Object.entries(this)) as Json<this>;
  }

  /** Assigns a plain JSON typed against all attributes of this model class; returns the model. */
  init(json: Json<this>): this {
    Object.assign(this, json);
    return this;
  }
}
