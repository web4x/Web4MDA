import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class M1Class extends UcpComponent {
  metaclass = undefined;
  constructor() {
    super();
  }

  static get typeArguments() {
    return { UcpComponent: [ClassModel] };
  }

  init(model, metaclass) {
    super.init(model);
    this.metaclass = metaclass;
    return this;
  }

  get classModel() {
    return this.model instanceof ClassModel ? this.model : new ClassModel();
  }

  get extension() {
    return this.metaclass === undefined ? '' : this.metaclass.extensionOf(this.classModel);
  }

  toSource() {
    return this.metaclass === undefined ? '' : this.metaclass.sourceOf(this.classModel);
  }

  async save(dir) {
    const source = this.toSource();
    if (source === '') return '';
    const path = this.extension === '' ? `${dir}/${this.name}` : `${dir}/${this.name}.${this.extension}`;
    const fs = await import('node:fs'); // dynamic: MOF stays browser-pure (spec/mof-self.md increment 2)
    fs.writeFileSync(path, source);
    return path;
  }
}

M1Class.start();
