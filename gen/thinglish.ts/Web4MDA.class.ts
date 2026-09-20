import { DefaultFile } from './DefaultFile.class.js';
import { DefaultFolder } from './DefaultFolder.class.js';
import { UcpComponent } from './UcpComponent.class.js';
import { Web4MDAModel } from './Web4MDAModel.class.js';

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

  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    if (!super.start(argv, entry)) return false;
    console.log(new Web4MDA().init().describe());
    return true;
  }
}

Web4MDA.start();
