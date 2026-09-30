import { File } from '../../../../DefaultFile/latest/src/thinglish.js/EAM/layer3/File.interface.js';
import { Model } from '../layer3/Model.class.js';
import { Interface } from './Interface.class.js';
import { Mof } from './Mof.class.js';
import { Tree } from '../layer3/Tree.interface.js';
import { TypedModel } from '../layer3/TypedModel.class.js';
import { Unit } from '../layer3/Unit.interface.js';

export class UcpUnit extends File {
  model = {};
  initialized = false;
  static leafChildren = [];
  parent = undefined;
  constructor() {
    super();
  }

  static get implements() {
    return [Unit];
  }

  static get typeParameters() {
    return ['M'];
  }

  static get mof() {
    return Mof.of(this);
  }

  static start(argv = globalThis.process?.argv ?? [], entry = '') {
    Mof.of(this);
    Mof.register(this);
    const main = argv[1];
    return main !== undefined && entry !== '' && new URL(main, 'file:///').href === entry;
  }

  init(json) {
    if (json instanceof Model) this.model = json;
    else this.model = this.build(json);
    this.initialized = true;
    return this;
  }

  get isInitialized() {
    return this.initialized;
  }

  get uuid() {
    return this.model.uuid ?? '';
  }

  get children() {
    Object.freeze(UcpUnit.leafChildren);
    return UcpUnit.leafChildren;
  }

  get name() {
    const name = this.model instanceof TypedModel ? this.model.name : '';
    return name === '' ? this.constructor.name : name;
  }

  get breadcrumb() {
    const above = this.parent instanceof UcpUnit ? this.parent.breadcrumb : [];
    return [...above, this];
  }

  get path() {
    return this.breadcrumb.map((f) => f.name).join('/');
  }

  get unit() {
    return this.model;
  }

  defaults() {
    return {};
  }

  build(json) {
    const modelClass = Mof.of(this.constructor).modelClass;
    if (modelClass === undefined) {
      if (json === undefined) return {};
      throw new Error(`${this.constructor.name}: no model class declared (typeArguments { UcpComponent: [XModel] }) — init(json) cannot guess`);
    }
    return new modelClass().init((json ?? this.defaults()));
  }
}
