import { Model } from './Model.js';
import { Web4MDAModel } from './Web4MDAModel.js';

export class Web4MDA {
  private model: Model = {};
  private initialized = false;
  constructor() {}

  init(model: Model = new Web4MDAModel()): this {
    this.model = model;
    this.initialized = true;
    return this;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }

  describe(): string {
    if (!(this.model instanceof Web4MDAModel)) return 'Web4MDA (uninitialized)';
    return `${this.model.name} v${this.model.version}`;
  }

  static start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    const main = argv[1];
    if (main === undefined || new URL(main, 'file:///').href !== entry) return false;
    console.log(new Web4MDA().init().describe());
    return true;
  }
}

Web4MDA.start();
