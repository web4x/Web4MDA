import { Interface } from './Interface.js';
import { Model } from './Model.js';
import { Unit } from './Unit.js';

/**
 * UcpUnit — the U of UCP as a base class: a thing that HAS a model and is therefore a Unit (its uuid is its
 * model's). Owns the radical-oop §3 machinery ONCE for every class with a model: `model` is `{}` until `init()`
 * (typed `Partial<Model>` — a model with nothing yet), `init()` returns this, `isInitialized`. Nothing more:
 * no display, no tree, no children — a plain File is a UcpUnit and is NOT a component (spec/ucp.md).
 * UcpComponent extends it and adds Displayable + Component.
 */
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

  /** A unit with a model: its identity is its model's. Empty until init(). */
  get uuid(): string {
    return this.model.uuid ?? '';
  }

  /** The unit as data: the model, read-only — what an object diagram or a store sees of this thing. */
  get unit(): Partial<Model> {
    return this.model;
  }

  protected defaultModel(): Partial<Model> {
    return {};
  }
}
