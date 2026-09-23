import { DefaultFile } from './DefaultFile.js';
import { DefaultFolder } from './DefaultFolder.js';
import { M1Catalog } from './MOF/M1/M1Catalog.js';
import { UcpComponent } from './UcpComponent.js';
import { Web4MDAModel } from './Web4MDAModel.js';

/**
 * Web4MDA — Web4 Model-Driven Architecture.
 * Radical OOP: every domain concept is a class owning its data AND its behaviour.
 * No free functions, no rogue module-level code — the class starts itself.
 * Environment-agnostic: runs under Node and as a browser ES module (no `node:` imports, no bare `process`).
 */
export class Web4MDA extends UcpComponent<Web4MDAModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [Web4MDAModel] };
  }

  describe(): string {
    if (!this.isInitialized) return 'Web4MDA (uninitialized)';
    return `${this.name} v${this.model.version ?? ''}`;
  }

  /**
   * The sample at M0 (Tron: "let Web4MDA create a sample md file in a folder"): a DefaultFolder `sample` holding
   * one DefaultFile `readme.md` among its `children`. Units, so uuids — minted ONCE here (no store yet), never per run.
   */
  sample(): DefaultFolder {
    const folder = new DefaultFolder().init({
      uuid: '5b1c2e0a-7d3f-4c8e-9a61-2f0b7c4d8e13',
      name: 'sample',
      path: 'sample',
    });
    folder.children.push(
      new DefaultFile().init({
        uuid: 'c9e4f7a2-1b6d-4e0f-8c35-7a2d9b1e6f04',
        name: 'readme.md',
        path: 'sample/readme.md',
      }),
    );
    return folder;
  }

  /**
   * Constructor-of-the-process (OOSH `script.start()` pattern):
   * runs only when this module is the entry point, does nothing on import (and nothing in a browser).
   */
  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    if (!super.start(argv, entry)) return false;
    let mda = new Web4MDA().init();
    
    console.log(mda.describe());
    mda.generate();
    return true;
  }

  generate() : void {
    M1Catalog.start();
  }
}


Web4MDA.start();
