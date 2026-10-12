import { DefaultFile } from '../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/DefaultFile.class.js';
import { DefaultFolder } from './DefaultFolder.class.js';
import { FileModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/FileModel.class.js';
import { NodeJSFile } from '../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/NodeJSFile.class.js';

export class NodeJSFolder extends DefaultFolder {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.DefaultFolder';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileModel] };
  }

  override async exists(): Promise<boolean> {
    const fs = await import('node:fs/promises');
    try {
      await fs.access(this.path);
      return true;
    } catch (error) {
      if (NodeJSFile.isMissing(error)) return false;
      throw error;
    }
  }

  override existsSync(): boolean {
    const fs = globalThis.process?.getBuiltinModule?.('node:fs');
    if (fs === undefined) return this.refuse('existsSync');
    return fs.statSync(this.path, { throwIfNoEntry: false })?.isDirectory() === true;
  }

  override async remove(): Promise<this> {
    const fs = await import('node:fs/promises');
    await fs.rm(this.path, {
      recursive: true,
    });
    return this;
  }

  override async create(): Promise<this> {
    const fs = await import('node:fs/promises');
    await fs.mkdir(this.path, {
      recursive: true,
    });
    return this;
  }

  override async list(): Promise<Array<DefaultFile | DefaultFolder>> {
    const fs = await import('node:fs/promises');
    const entries = await fs.readdir(this.path, {
      withFileTypes: true,
    });
    return entries.sort((a, b) => a.name.localeCompare(b.name)).map((e) => (e.isDirectory() ? this.folder(e.name) : this.file(e.name)));
  }

  override file(name: string): NodeJSFile {
    const file = super.file(name);
    if (file instanceof NodeJSFile) return file;
    throw new Error(`NodeJSFolder.file('${name}'): expected a NodeJSFile, the folder holds a ${file.constructor.name}`);
  }

  protected override get fileKind(): new () => DefaultFile {
    return NodeJSFile;
  }

  protected override get folderKind(): new () => DefaultFolder {
    return NodeJSFolder;
  }
}

NodeJSFolder.start();
