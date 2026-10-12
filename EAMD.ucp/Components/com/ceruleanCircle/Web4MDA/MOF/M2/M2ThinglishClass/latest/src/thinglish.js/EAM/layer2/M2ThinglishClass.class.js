import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { ImportModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ImportModel.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/MethodModel.class.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/thinglish.js/EAM/layer2/M2AbstractRelationship.class.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/thinglish.js/EAM/layer2/M2ES2020Class.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.js/EAM/layer2/M3Class.class.js';

export class M2ThinglishClass extends M2ES2020Class {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2ThinglishClass';
  }

  get directory() {
    return 'thinglish.js';
  }

  extensionOf(c) {
    return c.isInterface ? 'interface.js' : 'class.js';
  }

  importFileOf(i) {
    return `${i.declaredBy}.${i.isInterface ? 'interface' : 'class'}.js`;
  }

  renders(_m) {
    return true;
  }

  relationshipMemberLines(end, c) {
    return ['', `  get ${end.name}() {`, `    throw new Error('${c.name}.${end.name}: interface member');`, '  }'];
  }

  methodLines(m, c) {
    if (!m.isAbstract) return super.methodLines(m, c);
    return [`  ${this.signature(m)} {`, `    throw new Error('${c.name}.${m.name}: interface member');`, '  }'];
  }

  defaults() {
    return {
      ...super.defaults(),
      name: 'M2ThinglishClass',
      language: 'Thinglish',
      namespace: '',
    };
  }
}

M2ThinglishClass.start();
