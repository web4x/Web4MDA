import { ClassModel } from '../ClassModel.js';
import { M1Catalog } from '../M1/M1Catalog.js';
import { M1Class } from '../M1/M1Class.js';
import { M2TypescriptClass } from './M2TypescriptClass.js';

/**
 * M2 — the abstract class concept: a TypeScript class that cannot be instantiated.
 * An instance of M3Class; the metaclass of `Model`.
 */
export class M2AbstractClass extends M2TypescriptClass {
  constructor() {
    super();
  }

  override create(classModel: ClassModel): M1Class {
    const m1 = new ClassModel();
    Object.assign(m1, classModel);
    m1.isAbstract = true;
    return super.create(m1);
  }

  override createExisting(catalog: M1Catalog = new M1Catalog().init()): M1Class[] {
    return catalog.abstractClasses().map((c) => this.create(c));
  }

  protected override defaultModel(): ClassModel {
    const c = super.defaultModel();
    c.name = 'M2AbstractClass';
    c.isAbstract = true;
    return c;
  }
}
