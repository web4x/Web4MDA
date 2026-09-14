import { Model } from './Model.js';
import { Web4MDAModel } from './Web4MDAModel.js';

export class Web4MDA {
  model = {};
  initialized = false;
  constructor() {}

  init(model = new Web4MDAModel()) {
    this.model = model;
    this.initialized = true;
    return this;
  }

  get isInitialized() {
    return this.initialized;
  }

  describe() {
    if (!(this.model instanceof Web4MDAModel)) return 'Web4MDA (uninitialized)';
    return `${this.model.name} v${this.model.version}`;
  }

  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {
    const main = argv[1];
    if (main === undefined || new URL(main, 'file:///').href !== entry) return false;
    console.log(new Web4MDA().init().describe());
    return true;
  }
}

Web4MDA.start();
