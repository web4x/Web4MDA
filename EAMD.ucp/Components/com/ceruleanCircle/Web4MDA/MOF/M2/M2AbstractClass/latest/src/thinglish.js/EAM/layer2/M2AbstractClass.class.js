import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { M1Class } from '../../../../../../../M1/M1Class/latest/src/thinglish.js/EAM/layer2/M1Class.class.js';
import { M2TypescriptClass } from '../../../../../../M2TypescriptClass/latest/src/thinglish.js/EAM/layer2/M2TypescriptClass.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.js/EAM/layer2/M3Class.class.js';

export class M2AbstractClass extends M2TypescriptClass {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractClass';
  }

  create(classModel) {
    const m1 = new ClassModel().init({
      ...classModel.toJSON(),
      isAbstract: true,
    });
    return super.create(m1);
  }

  createExisting(catalog) {
    this.resolving(catalog);
    return catalog.abstractClasses().map((c) => this.create(c));
  }

  defaults() {
    return {
      ...super.defaults(),
      name: 'M2AbstractClass',
      isAbstract: true,
    };
  }

  static get incorporates() {
    return ClassModel; // the ONE authored mark (plan 2026-10-11 ruling 4, Tron Q2 A): a stored ClassModel unit is typed by THIS component
  }
}

M2AbstractClass.start();
