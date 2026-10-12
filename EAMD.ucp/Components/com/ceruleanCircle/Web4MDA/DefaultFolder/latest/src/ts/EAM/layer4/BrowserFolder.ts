import { BrowserFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer4/BrowserFile.js';
import { DefaultFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';
import { FileServer } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/FileServer.js';
import { Interface } from '../../../../../../latest/src/ts/EAM/layer2/Interface.js';
import { Process } from '../../../../../../latest/src/ts/EAM/layer3/Process.js';

/**
 * BrowserFolder — the folder contract (DefaultFolder) in the browser (spec/component-model.md rule 3, EAM layer 4):
 * each operation is ONE `fetch` to a FileServer. A ROOT BrowserFolder is named by the server's origin
 * (`http://127.0.0.1:<port>`); `file(name)`/`folder(name)` yield Browser units below it, so every path is derived.
 */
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

  /** The folder's entries as Browser units — the server answers names and kinds, the tree builds the units. */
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
