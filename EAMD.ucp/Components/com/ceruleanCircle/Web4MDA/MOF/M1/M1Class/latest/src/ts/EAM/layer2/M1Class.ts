import type { Init } from '../../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { ClassModel } from '../../../../../../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';
import { UcpComponent } from '../../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import type { M2ES2020Class } from '../../../../../../../M2/M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';

/**
 * M1 — a concrete class of this repository, as an object.
 * Created by an M2 class (its metaclass), which owns the language it is rendered in.
 */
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

  /** The file extension of this class in its language (`ts`, `js`, `class.js`, `interface.js`); empty without a metaclass. */
  get extension(): string {
    return this.metaclass === undefined ? '' : this.metaclass.extensionOf(this.classModel);
  }

  /** The source code of this class — rendered by its metaclass in the metaclass's language. */
  toSource(): string {
    return this.metaclass === undefined ? '' : this.metaclass.sourceOf(this.classModel);
  }

  /** Writes this class to `<dir>/<name>.<extension>` and returns the path — '' when this language has no artifact for it. */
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
