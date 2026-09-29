import { Model } from '../layer3/Model.class.js';
import { Interface } from './Interface.class.js';
import { Mof } from './Mof.class.js';
import { Unit } from '../layer3/Unit.interface.js';

export class UcpUnit {
  model = {};
  initialized = false;
  constructor() {}

  static get implements() {
    return [Unit];
  }

  static get typeParameters() {
    return ['M'];
  }

  static get typeArguments() {
    return {};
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
