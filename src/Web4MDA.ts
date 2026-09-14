import { Model } from './Model.js';
import { Web4MDAModel } from './Web4MDAModel.js';

/**
 * Web4MDA — Web4 Model-Driven Architecture.
 * Radical OOP: every domain concept is a class owning its data AND its behaviour.
 * No free functions, no rogue module-level code — the class starts itself.
 * Environment-agnostic: runs under Node and as a browser ES module (no `node:` imports, no bare `process`).
 */
export class Web4MDA {
  /** The model — empty JSON until init() (spec §3). */
  private model: Model = {};
  private initialized = false;

  /** Every class has an empty, parameterless constructor (spec §3). */
  constructor() {}

  /** Initializes the model; state enters here, never through the constructor (spec §3). */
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

  /**
   * Constructor-of-the-process (OOSH `script.start()` pattern):
   * runs only when this module is the entry point, does nothing on import (and nothing in a browser).
   */
  static start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    const main = argv[1];
    if (main === undefined || new URL(main, 'file:///').href !== entry) return false;
    console.log(new Web4MDA().init().describe());
    return true;
  }
}

Web4MDA.start();
