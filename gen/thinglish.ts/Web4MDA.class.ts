import { DefaultFile } from './DefaultFile.class.js';
import { DefaultFolder } from './DefaultFolder.class.js';
import { FileModel } from './FileModel.class.js';
import { Model } from './Model.class.js';
import { UcpComponent } from './UcpComponent.class.js';
import { Web4MDAModel } from './Web4MDAModel.class.js';

export class Web4MDA extends UcpComponent {
  constructor() {
    super();
  }

  describe(): string {
    if (!(this.model instanceof Web4MDAModel)) return 'Web4MDA (uninitialized)';
    return `${this.name} v${this.model.version}`;
  }

  sample(): DefaultFolder {
    const folderModel = new FileModel();
    folderModel.uuid = '5b1c2e0a-7d3f-4c8e-9a61-2f0b7c4d8e13';
    folderModel.name = 'sample';
    folderModel.path = 'sample';
    const fileModel = new FileModel();
    fileModel.uuid = 'c9e4f7a2-1b6d-4e0f-8c35-7a2d9b1e6f04';
    fileModel.name = 'readme.md';
    fileModel.path = 'sample/readme.md';
    const folder = new DefaultFolder().init(folderModel);
    folder.children.push(new DefaultFile().init(fileModel));
    return folder;
  }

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
