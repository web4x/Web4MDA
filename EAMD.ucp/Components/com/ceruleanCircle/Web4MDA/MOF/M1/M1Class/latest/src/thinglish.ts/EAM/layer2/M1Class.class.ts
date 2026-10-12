import type { Init } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/Model.class.js';
import { ClassModel } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer3/ClassModel.class.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/NodeJSFolder.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';
import type { M2ES2020Class } from '../../../../../../../M2/M2ES2020Class/latest/src/thinglish.ts/EAM/layer2/M2ES2020Class.class.js';

export class M1Class extends UcpComponent<ClassModel> {
  private metaclass: M2ES2020Class | undefined = undefined;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1.M1Class';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ClassModel] };
  }

  override init(model?: Init<ClassModel> | ClassModel, metaclass?: M2ES2020Class): this {
    super.init(model);
    this.metaclass = metaclass;
    return this;
  }

  get classModel(): ClassModel {
    return this.model instanceof ClassModel ? this.model : new ClassModel();
  }

  get extension(): string {
    return this.metaclass === undefined ? '' : this.metaclass.extensionOf(this.classModel);
  }

  toSource(): string {
    return this.metaclass === undefined ? '' : this.metaclass.sourceOf(this.classModel);
  }

  async save(dir: string): Promise<string> {
    const source = this.toSource();
    if (source === '') return '';
    const file = new NodeJSFolder().init({
      name: dir,
    }).file(this.extension === '' ? this.name : `${this.name}.${this.extension}`);
    await file.writeAtomic(source);
    return file.path;
  }
}

M1Class.start();
