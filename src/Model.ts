/**
 * Model — the abstract base of every class's model (spec/radical-oop.md §3).
 *
 * The model IS the scenario-unit data of an object. Before `init()` an object holds the
 * empty JSON `{}` as its model — structurally a valid, empty `Model` — and rehydrates a
 * concrete `Model` subclass through `init()`. `Model` itself carries no required members
 * on purpose: that is what makes `{}` the legal empty model.
 */
export abstract class Model {
  constructor() {}
}
