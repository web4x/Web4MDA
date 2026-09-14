import { pathToFileURL } from 'node:url';
import { Model } from './Model.js';
import { Web4MDAModel } from './Web4MDAModel.js';

/**
 * Web4MDA — Web4 Model-Driven Architecture.
 * Radical OOP: every domain concept is a class owning its data AND its behaviour.
 * No free functions, no rogue module-level code — the class starts itself.
 */
export class Web4MDA {
  /** The model — empty JSON until init() (spec §3). */
  private model: Model = {};
  private isInitialized = false;

  /** Every class has an empty, parameterless constructor (spec §3). */
  constructor() {}

  /** Initializes the model; state enters here, never through the constructor (spec §3). */
  init(model: Model = new Web4MDAModel()): this {
    this.model = model;
    this.isInitialized = true;
    return this;
  }

  get initialized(): boolean {
    return this.isInitialized;
  }

  describe(): string {
    if (!(this.model instanceof Web4MDAModel)) return 'Web4MDA (uninitialized)';
    return `${this.model.name} v${this.model.version}`;
  }

  /**
   * Constructor-of-the-process (OOSH `script.start()` pattern):
   * runs only when this module is the entry point, does nothing on import.
   */
  static start(argv: readonly string[] = process.argv, entry: string = import.meta.url): boolean {
    const main = argv[1];
    if (main === undefined || pathToFileURL(main).href !== entry) return false;
    console.log(new Web4MDA().init().describe());
    return true;
  }
}

Web4MDA.start();
