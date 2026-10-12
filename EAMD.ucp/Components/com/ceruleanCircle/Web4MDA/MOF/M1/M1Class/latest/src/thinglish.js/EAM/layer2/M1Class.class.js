import { ClassModel } from '../../../../../../../../latest/src/thinglish.js/EAM/layer3/ClassModel.class.js';
import { NodeJSFolder } from '../../../../../../../../DefaultFolder/latest/src/thinglish.js/EAM/layer2/NodeJSFolder.class.js';
import { UcpComponent } from '../../../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class M1Class extends UcpComponent {
  metaclass = undefined;
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.MOF.M1.M1Class';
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
    const file = new NodeJSFolder().init({
      name: dir,
    }).file(this.extension === '' ? this.name : `${this.name}.${this.extension}`);
    await file.writeAtomic(source);
    return file.path;
  }
}

M1Class.start();
