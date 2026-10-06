import { Unit } from './Unit.interface.js';

export type Writable<M, K extends keyof M> = (<T>() => T extends { [Q in K]: M[K] } ? 1 : 2) extends <T>() => T extends { -readonly [Q in K]: M[K] } ? 1 : 2 ? K : never;

export type Json<M> = { [K in keyof M as M[K] extends (...a: never[]) => unknown ? never : Writable<M, K>]: M[K] };

export type Optional<M, K extends keyof M> = K extends DefaultedKey ? K : M[K] extends boolean | readonly unknown[] | Record<string, readonly unknown[]> ? K : never;

export type Init<M> = { [K in keyof Json<M> as K extends Optional<M, K> ? never : K]: Json<M>[K] } & { [K in keyof Json<M> as K extends Optional<M, K> ? K : never]?: Json<M>[K] };

export type DefaultedKey = 'uuid' | 'displayName' | 'icon' | 'badge' | 'description';

export type Reference = (new () => { init(json?: unknown): unknown }) | string;

export abstract class Model extends Unit {
  constructor() {
    super();
  }

  toJSON(): Json<this> {
    return Object.fromEntries(Object.entries(this)) as Json<this>;
  }

  init(json: Init<this>): this {
    Object.assign(this, this.rehydrated(json));
    return this;
  }

  static get references(): Record<string, Reference> {
    return {};
  }

  private rehydrated(json: object): object {
    let ends = Model.references;
    for (let k = this.constructor; k !== Model && k !== null; k = Object.getPrototypeOf(k)) {
      const own = Object.getOwnPropertyDescriptor(k, 'references');
      if (own !== undefined && own.get !== undefined) ends = { ...own.get.call(k), ...ends };
    }
    const plain = { ...json };
    for (const [key, target] of Object.entries(ends)) {
      const value = Reflect.get(plain, key);
      if (value === undefined || (Array.isArray(value) && value.length === 0)) continue;
      if (typeof target === 'string') throw new Error(target);
      Reflect.set(plain, key, Array.isArray(value) ? value.map((stored) => this.rehydrate(key, target, stored)) : this.rehydrate(key, target, value));
    }
    return plain;
  }

  private rehydrate(key: string, target: new () => { init(json?: unknown): unknown }, stored: unknown): unknown {
    if (stored instanceof target) return stored;
    const held = Reflect.get(Object(stored), 'heldUnits');
    if (Array.isArray(held) && held.length > 0) throw new Error(`${this.constructor.name}.${key}: the stored ${target.name} holds ${held.length} unit(s) - rehydrating it by value would drop them, refused (spec/model-json.md AC12)`);
    if (Reflect.get(Object(stored), 'initialized') === false) return new target();
    return new target().init(Reflect.get(Object(stored), 'model'));
  }
}
