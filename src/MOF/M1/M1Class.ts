import type { Init } from '../../Model.js';
import { ClassModel } from '../../ClassModel.js';
import { UcpComponent } from '../../UcpComponent.js';
import type { M2ES2020Class } from '../M2/M2ES2020Class.js';

/**
 * M1 — a concrete class of this repository, as an object.
 * Created by an M2 class (its metaclass), which owns the language it is rendered in.
 */
export class M1Class extends UcpComponent<ClassModel> {
  private metaclass: M2ES2020Class | undefined = undefined;

  constructor() {
    super();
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
    const path = this.extension === '' ? `${dir}/${this.name}` : `${dir}/${this.name}.${this.extension}`;
    const fs = await import('node:fs'); // dynamic: MOF stays browser-pure (spec/mof-self.md increment 2)
    fs.writeFileSync(path, source);
    return path;
  }
}

M1Class.start();
