import { Interface } from './Interface.class.js';
import { Model } from './Model.class.js';
import { Unit } from './Unit.interface.js';

export abstract class UcpUnit implements Unit {
  protected model: Partial<Model> = {};
  private initialized = false;
  constructor() {}

  static get implements(): Array<typeof Interface> {
    return [Unit];
  }

  static get typeArguments(): Record<string, Array<abstract new () => object>> {
    return {};
  }

  init(model: Partial<Model> = this.defaultModel()): this {
    this.model = model;
    this.initialized = true;
    return this;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  get uuid(): string {
    return this.model.uuid ?? '';
  }

  get unit(): Partial<Model> {
    return this.model;
  }

  protected defaultModel(): Partial<Model> {
    return {};
  }
}
