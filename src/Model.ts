import { Unit } from './Unit.js';

/**
 * Model — the abstract base of every class's model (spec/radical-oop.md §3), and a Unit (spec/ucp.md):
 * every model has a uuid. The model IS the scenario-unit data of an object. Before `init()` an object holds
 * the empty JSON `{}` — typed `Partial<Model>`: a model with nothing yet — and rehydrates a concrete
 * `Model` subclass through `init()`. `Model` itself adds no members beyond the Unit's uuid.
 */
export abstract class Model extends Unit {
  constructor() {
    super();
  }
}
