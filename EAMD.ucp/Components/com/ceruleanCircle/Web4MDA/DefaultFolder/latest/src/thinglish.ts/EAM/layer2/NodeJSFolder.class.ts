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

  override async filePaths(): Promise<string[]> {
    const fs = await import('node:fs/promises');
    const nodePath = await import('node:path');
    let entries;
    try {
      entries = await fs.readdir(this.path, {
        recursive: true,
        withFileTypes: true,
      });
    } catch (error) {
      if (NodeJSFile.isMissing(error)) return [];
      throw error;
    }
    return entries
      .filter((e) => !e.isDirectory())
      .map((e) => [this.path, nodePath.relative(this.path, e.parentPath), e.name].filter((s) => s !== '').join('/')) // the folder's OWN path as prefix: readdir NORMALIZES parentPath ('./x' -> 'x'), a derived unit path never is
      .sort((a, b) => {
        const x = a.split('/');
        const y = b.split('/');
        for (let i = 0; i < Math.min(x.length, y.length); i += 1) if (x[i] !== y[i]) return (x[i] ?? '').localeCompare(y[i] ?? '');
        return x.length - y.length;
      });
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
