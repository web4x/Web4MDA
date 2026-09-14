import { Model } from './Model.js';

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

  check(ctor: new () => { init(): unknown; isInitialized: boolean }): string[] {
    const violations = [];
    if (ctor.length !== 0) violations.push(`${ctor.name}: constructor takes ${ctor.length} parameter(s), must take 0`);
    const instance = new ctor();
    const model = Reflect.get(instance, 'model');
    if (JSON.stringify(model) !== '{}') violations.push(`${ctor.name}: model before init() is ${JSON.stringify(model)}, must be {}`);
    if (instance.isInitialized) violations.push(`${ctor.name}: isInitialized is true before init()`);
    if (instance.init() !== instance) violations.push(`${ctor.name}: init() does not return this`);
    if (!instance.isInitialized) violations.push(`${ctor.name}: isInitialized is false after init()`);
    return violations;
  }
}
