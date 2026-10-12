import { BrowserFile } from '../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer4/BrowserFile.class.js';
import { DefaultFile } from '../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/DefaultFile.class.js';
import { DefaultFolder } from '../layer2/DefaultFolder.class.js';
import { FileModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/FileModel.class.js';
import { FileServer } from '../layer2/FileServer.class.js';
import { Interface } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/Interface.class.js';
import { Process } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/Process.interface.js';

export class BrowserFolder extends DefaultFolder implements Process {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.DefaultFolder';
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

  override existsSync(): boolean {
    return this.refuse('existsSync');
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
