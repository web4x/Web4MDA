import { ClassModel } from '../../ClassModel.js';
import type { Init } from '../../Model.js';
import type { M1Catalog } from '../M1/M1Catalog.js';
import { M1Class } from '../M1/M1Class.js';
import { M2TypescriptClass } from './M2TypescriptClass.js';
import { M3Class } from '../M3/M3Class.js';

/**
 * M2 — the abstract class concept: a TypeScript class that cannot be instantiated.
 * An instance of M3Class; the metaclass of `Model`.
 */
export class M2AbstractClass extends M2TypescriptClass {
  constructor() {
    super();
  }

  override create(classModel: ClassModel): M1Class {
    const m1 = new ClassModel().init({
      ...classModel.toJSON(),
      isAbstract: true,
    });
    return super.create(m1);
  }

  override createExisting(catalog: M1Catalog): M1Class[] {
    return catalog.abstractClasses().map((c) => this.create(c));
  }

  protected override defaults(): Init<ClassModel> {
    return {
      ...super.defaults(),
      name: 'M2AbstractClass',
      isAbstract: true,
    };
  }
}

M2AbstractClass.start();
