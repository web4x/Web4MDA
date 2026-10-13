import { DefaultFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';
import { Folder } from '../../../../../../latest/src/ts/EAM/layer3/Folder.js';
import { Interface } from '../../../../../../latest/src/ts/EAM/layer2/Interface.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * DefaultFolder — the default Folder component (Tron: "defaultFolder implementing folder … being a ucpComponent"):
 * a UcpComponent of a FileModel whose children are the Files it holds — the filesystem tree, ONE collection for
 * files and sub-folders. User-centric: `new DefaultFolder().init({ name })`.
 *
 * The EAM layer-2 folder-unit CONTRACT (spec/component-model.md rule 1): `exists()`, `remove()`, `create()`, `list()`
 * (async, at the derived `path` — never passed in) and the TREE operations `file(name)` / `folder(name)`: the held
 * child of that name, created and attached through `add` (the ONE path) when absent. DefaultFolder does no I/O — the
 * I/O operations REFUSE by rejecting with a named error; `NodeJSFolder` (and the layer-4 `BrowserFolder`) implement them.
 */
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

  /** Whether the folder is there. */
  async exists(): Promise<boolean> {
    return this.refuse('exists');
  }

  existsSync(): boolean {
    return this.refuse('existsSync');
  }

  /** Removes the folder and everything below it. */
  async remove(): Promise<this> {
    return this.refuse('remove');
  }

  /** Creates the folder (and every missing folder above it). */
  async create(): Promise<this> {
    return this.refuse('create');
  }

  /** What the folder holds ON DISK, as units — each one held here (attached through `add`). */
  async list(): Promise<Array<DefaultFile | DefaultFolder>> {
    return this.refuse('list');
  }

  /** Every file BELOW this folder, at any depth, as its path — depth first, by name (a link counts as a file); none when the folder is not there. ONE listing owned by the folder (P6). */
  async filePaths(): Promise<string[]> {
    return this.refuse('filePaths');
  }

  /** The held file called `name` — created as this folder's file kind and attached through `add` when absent. */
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

  /** The held folder called `name` — created as this folder's own kind and attached through `add` when absent. */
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

  /** The file units this folder makes: the contract's own. An I/O implementation narrows it (NodeJSFolder → NodeJSFile). */
  protected get fileKind(): new () => DefaultFile {
    return DefaultFile;
  }

  /** The folder units this folder makes: the contract's own. An I/O implementation narrows it to itself. */
  protected get folderKind(): new () => DefaultFolder {
    return DefaultFolder;
  }

  /** The contract's own answer where no I/O implementation stands behind it: a REJECTION naming the operation. */
  protected refuse(operation: string): never {
    throw new Error(`${this.constructor.name}.${operation}(): the folder-unit contract has no I/O here — use NodeJSFolder (Node) or BrowserFolder (browser) for '${this.path}'`);
  }
}

DefaultFolder.start();
