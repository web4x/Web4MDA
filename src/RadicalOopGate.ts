import { Model } from './Model.js';

/** A class as the gate sees it: parameterless-constructible with the spec §3 shape. */
type Gated = new () => { init(): unknown; isInitialized: boolean };

/**
 * RadicalOopGate — gates the spec/radical-oop.md §3 shape of a class (§12: gate the hazard):
 * `new X()` takes 0 parameters, `model` is `{}` before `init()`, `init()` returns the same
 * instance and flips `isInitialized`. Returns the violations; an empty list is green.
 */
export class RadicalOopGate {
  private model: Model = {};
  private initialized = false;

  constructor() {}

  init(model: Model = {}): this {
    this.model = model;
    this.initialized = true;
    return this;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  check(ctor: Gated): string[] {
    const violations: string[] = [];
    if (ctor.length !== 0) violations.push(`${ctor.name}: constructor takes ${ctor.length} parameter(s), must take 0`);
    const instance = new ctor();
    const model = (instance as { model?: unknown }).model;
    if (JSON.stringify(model) !== '{}') violations.push(`${ctor.name}: model before init() is ${JSON.stringify(model)}, must be {}`);
    if (instance.isInitialized) violations.push(`${ctor.name}: isInitialized is true before init()`);
    if (instance.init() !== instance) violations.push(`${ctor.name}: init() does not return this`);
    if (!instance.isInitialized) violations.push(`${ctor.name}: isInitialized is false after init()`);
    return violations;
  }
}
