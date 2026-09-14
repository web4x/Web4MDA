import { Model } from '../../Model.js';
import { ClassModel } from '../ClassModel.js';

/** What M3Class can instantiate: anything with the radical-OOP §3 shape (parameterless ctor + init(): this). */
type Instantiable<T> = new () => T & { init(): T };

/**
 * M3 — the class of classes (MOF meta-metamodel). It owns GENERIC construction: any class with an
 * empty constructor and an `init()` can be instantiated by M3Class — this is why spec §3 demands
 * that shape. M3 knows NOTHING of M2 (Tron: "M3 MUST NOT have any dependencies to M2 — M2 may use
 * M3 to instantiate itself"); the M2 classes ask M3Class for their own instances.
 */
export class M3Class {
  private model: Model = {};
  private initialized = false;

  constructor() {}

  init(model: Model = this.defaultModel()): this {
    this.model = model;
    this.initialized = true;
    return this;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  get name(): string {
    return this.model instanceof ClassModel ? this.model.name : '';
  }

  /** Instantiates a class by its constructor: `new ctor().init()` — no arguments, ever (spec §3). */
  instantiate<T>(ctor: Instantiable<T>): T {
    return new ctor().init();
  }

  private defaultModel(): ClassModel {
    const c = new ClassModel();
    c.name = 'M3Class';
    c.level = 'M3';
    return c;
  }
}
