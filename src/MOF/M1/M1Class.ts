import { Model } from '../../Model.js';
import { ClassModel } from '../ClassModel.js';
import type { M2ES2020Class } from '../M2/M2ES2020Class.js';

/**
 * M1 — a concrete class of this repository, as an object.
 * Created by an M2 class (its metaclass), which owns the language it is rendered in.
 */
export class M1Class {
  private model: Model = {};
  private initialized = false;
  private metaclass: M2ES2020Class | undefined = undefined;

  constructor() {}

  init(model: Model = new ClassModel(), metaclass?: M2ES2020Class): this {
    this.model = model;
    this.metaclass = metaclass;
    this.initialized = true;
    return this;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  get name(): string {
    return this.model instanceof ClassModel ? this.model.name : '';
  }

  get classModel(): ClassModel {
    return this.model instanceof ClassModel ? this.model : new ClassModel();
  }

  /** The source code of this class — rendered by its metaclass in the metaclass's language. */
  toSource(): string {
    return this.metaclass === undefined ? '' : this.metaclass.sourceOf(this.classModel);
  }
}
