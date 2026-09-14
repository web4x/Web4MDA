import { writeFileSync } from 'node:fs';
import { Model } from '../../Model.js';
import { ClassModel } from '../../ClassModel.js';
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

  /** The file extension of this class's language (`ts`, `js`); empty without a metaclass. */
  get extension(): string {
    return this.metaclass === undefined ? '' : this.metaclass.extension;
  }

  /** The source code of this class — rendered by its metaclass in the metaclass's language. */
  toSource(): string {
    return this.metaclass === undefined ? '' : this.metaclass.sourceOf(this.classModel);
  }

  /** Writes this class to `<dir>/<name>.<extension>` and returns the path. */
  save(dir: string): string {
    const path = `${dir}/${this.name}.${this.extension}`;
    writeFileSync(path, this.toSource());
    return path;
  }
}
