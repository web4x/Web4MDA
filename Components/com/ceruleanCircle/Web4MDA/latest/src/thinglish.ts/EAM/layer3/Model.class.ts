import { Unit } from './Unit.interface.js';

export type Writable<M, K extends keyof M> = (<T>() => T extends { [Q in K]: M[K] } ? 1 : 2) extends <T>() => T extends { -readonly [Q in K]: M[K] } ? 1 : 2 ? K : never;

export type Json<M> = { [K in keyof M as M[K] extends (...a: never[]) => unknown ? never : Writable<M, K>]: M[K] };

export type Optional<M, K extends keyof M> = K extends DefaultedKey ? K : M[K] extends boolean | readonly unknown[] | Record<string, readonly unknown[]> ? K : never;

export type Init<M> = { [K in keyof Json<M> as K extends Optional<M, K> ? never : K]: Json<M>[K] } & { [K in keyof Json<M> as K extends Optional<M, K> ? K : never]?: Json<M>[K] };

export type DefaultedKey = 'uuid' | 'displayName' | 'icon' | 'badge' | 'description';

export abstract class Model extends Unit {
  constructor() {
    super();
  }

  toJSON(): Json<this> {
    return Object.fromEntries(Object.entries(this)) as Json<this>;
  }

  init(json: Init<this>): this {
    Object.assign(this, json);
    return this;
  }
}
