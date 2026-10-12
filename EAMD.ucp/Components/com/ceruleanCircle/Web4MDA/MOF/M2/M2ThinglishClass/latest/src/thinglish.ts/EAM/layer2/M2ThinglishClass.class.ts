import { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { ImportModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ImportModel.class.js';
import { MethodModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/MethodModel.class.js';
import { M2AbstractRelationship } from '../../../../../../M2AbstractRelationship/latest/src/thinglish.ts/EAM/layer2/M2AbstractRelationship.class.js';
import { M2ES2020Class } from '../../../../../../M2ES2020Class/latest/src/thinglish.ts/EAM/layer2/M2ES2020Class.class.js';
import { M3Class } from '../../../../../../../M3/M3Class/latest/src/thinglish.ts/EAM/layer2/M3Class.class.js';

export class M2ThinglishClass extends M2ES2020Class {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M2.M2ThinglishClass';
  }

  override get directory(): string {
    return 'thinglish.js';
  }

  override extensionOf(c: ClassModel): string {
    return c.isInterface ? 'interface.js' : 'class.js';
  }

  override importFileOf(i: ImportModel): string {
    return `${i.declaredBy}.${i.isInterface ? 'interface' : 'class'}.js`;
  }

  protected override renders(_m: MethodModel): boolean {
    return true;
  }

  protected override relationshipMemberLines(end: M2AbstractRelationship, c: ClassModel): string[] {
    return ['', `  get ${end.name}() {`, `    throw new Error('${c.name}.${end.name}: interface member');`, '  }'];
  }

  protected override methodLines(m: MethodModel, c: ClassModel): string[] {
    if (!m.isAbstract) return super.methodLines(m, c);
    return [`  ${this.signature(m)} {`, `    throw new Error('${c.name}.${m.name}: interface member');`, '  }'];
  }

  protected override defaults(): Init<ClassModel> {
    return {
      ...super.defaults(),
      name: 'M2ThinglishClass',
      language: 'Thinglish',
      namespace: '',
    };
  }
}

M2ThinglishClass.start();
