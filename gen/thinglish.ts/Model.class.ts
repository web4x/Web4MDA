import { Unit } from './Unit.interface.js';

export type Json<M> = { [K in keyof M as M[K] extends (...a: never[]) => unknown ? never : K]: M[K] };

export abstract class Model extends Unit {
  constructor() {
    super();
  }

  toJSON(): Json<this> {
    return Object.fromEntries(Object.entries(this)) as Json<this>;
  }

  init(json: Json<this>): this {
    Object.assign(this, json);
    return this;
  }
}
