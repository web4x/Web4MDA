import { DefaultFile } from '../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/DefaultFile.class.js';
import { FileModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/FileModel.class.js';
import { Folder } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/Folder.interface.js';
import { Interface } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/Interface.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export class DefaultFolder extends UcpComponent<FileModel> implements Folder {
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
    return [Folder];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileModel] };
  }

  async exists(): Promise<boolean> {
    return this.refuse('exists');
  }

  existsSync(): boolean {
    return this.refuse('existsSync');
  }

  async remove(): Promise<this> {
    return this.refuse('remove');
  }

  async create(): Promise<this> {
    return this.refuse('create');
  }

  async list(): Promise<Array<DefaultFile | DefaultFolder>> {
    return this.refuse('list');
  }

  async filePaths(): Promise<string[]> {
    return this.refuse('filePaths');
  }

  file(name: string): DefaultFile {
    const held = this.children.find((c) => c.name === name);
    if (held instanceof DefaultFile) return held;
    if (held !== undefined) throw new Error(`${this.path}: '${name}' is a ${held.constructor.name}, not a file`);
    const created = new this.fileKind().init({
      name: name,
    });
    this.add(created);
    return created;
  }

  folder(name: string): DefaultFolder {
    const held = this.children.find((c) => c.name === name);
    if (held instanceof DefaultFolder) return held;
    if (held !== undefined) throw new Error(`${this.path}: '${name}' is a ${held.constructor.name}, not a folder`);
    const created = new this.folderKind().init({
      name: name,
    });
    this.add(created);
    return created;
  }

  protected get fileKind(): new () => DefaultFile {
    return DefaultFile;
  }

  protected get folderKind(): new () => DefaultFolder {
    return DefaultFolder;
  }

  protected refuse(operation: string): never {
    throw new Error(`${this.constructor.name}.${operation}(): the folder-unit contract has no I/O here — use NodeJSFolder (Node) or BrowserFolder (browser) for '${this.path}'`);
  }
}

DefaultFolder.start();
