import { Model } from './Model.js';
import { UcpComponent } from './UcpComponent.js';
import { Web4MDAModel } from './Web4MDAModel.js';

/**
 * Web4MDA — Web4 Model-Driven Architecture.
 * Radical OOP: every domain concept is a class owning its data AND its behaviour.
 * No free functions, no rogue module-level code — the class starts itself.
 * Environment-agnostic: runs under Node and as a browser ES module (no `node:` imports, no bare `process`).
 */
export class Web4MDA extends UcpComponent {
  constructor() {
    super();
  }

  describe(): string {
    if (!(this.model instanceof Web4MDAModel)) return 'Web4MDA (uninitialized)';
    return `${this.name} v${this.model.version}`;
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

  protected override defaultModel(): Model {
    return new Web4MDAModel();
  }
}

Web4MDA.start();
