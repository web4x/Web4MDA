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
