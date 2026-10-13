import { DefaultFile } from '../../../../../../DefaultFile/latest/src/thinglish.js/EAM/layer2/DefaultFile.class.js';
import { DefaultFolder } from './DefaultFolder.class.js';
import { FileModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/FileModel.class.js';
import { NodeJSFile } from '../../../../../../DefaultFile/latest/src/thinglish.js/EAM/layer2/NodeJSFile.class.js';

export class NodeJSFolder extends DefaultFolder {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.DefaultFolder';
  }

  static get typeArguments() {
    return { UcpComponent: [FileModel] };
  }

  async exists() {
    const fs = await import('node:fs/promises');
    try {
      await fs.access(this.path);
      return true;
    } catch (error) {
      if (NodeJSFile.isMissing(error)) return false;
      throw error;
    }
  }

  existsSync() {
    const fs = globalThis.process?.getBuiltinModule?.('node:fs');
    if (fs === undefined) return this.refuse('existsSync');
    return fs.statSync(this.path, { throwIfNoEntry: false })?.isDirectory() === true;
  }

  async remove() {
    const fs = await import('node:fs/promises');
    await fs.rm(this.path, {
      recursive: true,
    });
    return this;
  }

  async create() {
    const fs = await import('node:fs/promises');
    await fs.mkdir(this.path, {
      recursive: true,
    });
    return this;
  }

  async list() {
    const fs = await import('node:fs/promises');
    const entries = await fs.readdir(this.path, {
      withFileTypes: true,
    });
    return entries.sort((a, b) => a.name.localeCompare(b.name)).map((e) => (e.isDirectory() ? this.folder(e.name) : this.file(e.name)));
  }

  async filePaths() {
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

  file(name) {
    const file = super.file(name);
    if (file instanceof NodeJSFile) return file;
    throw new Error(`NodeJSFolder.file('${name}'): expected a NodeJSFile, the folder holds a ${file.constructor.name}`);
  }

  get fileKind() {
    return NodeJSFile;
  }

  get folderKind() {
    return NodeJSFolder;
  }
}

NodeJSFolder.start();
