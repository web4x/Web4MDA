import { Model } from '../../Model.js';
import { ClassModel } from '../ClassModel.js';
import { M2AbstractClass } from '../M2/M2AbstractClass.js';
import { M2ES2020Class } from '../M2/M2ES2020Class.js';
import { M2TypescriptClass } from '../M2/M2TypescriptClass.js';

/**
 * M3 — the class of classes (MOF meta-metamodel). Its instances are the M2 class concepts.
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

  createM2AbstractClass(): M2AbstractClass {
    return new M2AbstractClass().init();
  }

  createM2TypescriptClass(): M2TypescriptClass {
    return new M2TypescriptClass().init();
  }

  createM2ES2020Class(): M2ES2020Class {
    return new M2ES2020Class().init();
  }

  /** All M2 instances of this M3 class. */
  createInstances(): M2ES2020Class[] {
    return [this.createM2AbstractClass(), this.createM2TypescriptClass(), this.createM2ES2020Class()];
  }

  private defaultModel(): ClassModel {
    const c = new ClassModel();
    c.name = 'M3Class';
    c.level = 'M3';
    return c;
  }
}
