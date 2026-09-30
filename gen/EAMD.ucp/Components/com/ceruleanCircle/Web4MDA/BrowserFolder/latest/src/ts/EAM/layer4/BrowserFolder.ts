import { BrowserFile } from '../../../../../../BrowserFile/latest/src/ts/EAM/layer4/BrowserFile.js';
import { DefaultFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';
import { FileServer } from '../../../../../../FileServer/latest/src/ts/EAM/layer2/FileServer.js';
import { Interface } from '../../../../../../latest/src/ts/EAM/layer2/Interface.js';
import { Process } from '../../../../../../latest/src/ts/EAM/layer3/Process.js';

export class BrowserFolder extends DefaultFolder implements Process {
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [Process];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileModel] };
  }

  override async exists(): Promise<boolean> {
    return (await FileServer.ask(this, 'folder.exists')) === true;
  }

  override async remove(): Promise<this> {
    await FileServer.ask(this, 'folder.remove');
    return this;
  }

  override async create(): Promise<this> {
    await FileServer.ask(this, 'folder.create');
    return this;
  }

  override async list(): Promise<Array<DefaultFile | DefaultFolder>> {
    const entries = await FileServer.entries(this);
    return entries.map((e) => (e.kind === 'folder' ? this.folder(e.name) : this.file(e.name)));
  }

  protected override get fileKind(): new () => DefaultFile {
    return BrowserFile;
  }

  protected override get folderKind(): new () => DefaultFolder {
    return BrowserFolder;
  }
}

BrowserFolder.start();
