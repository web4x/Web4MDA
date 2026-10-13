import { DefaultFile } from '../../../../../../DefaultFile/latest/src/thinglish.js/EAM/layer2/DefaultFile.class.js';
import { FileModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/FileModel.class.js';
import { Folder } from '../../../../../../latest/src/thinglish.js/EAM/layer3/Folder.interface.js';
import { Interface } from '../../../../../../latest/src/thinglish.js/EAM/layer2/Interface.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class DefaultFolder extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.DefaultFolder';
  }

  static get implements() {
    return [Folder];
  }

  static get typeArguments() {
    return { UcpComponent: [FileModel] };
  }

  async exists() {
    return this.refuse('exists');
  }

  existsSync() {
    return this.refuse('existsSync');
  }

  async remove() {
    return this.refuse('remove');
  }

  async create() {
    return this.refuse('create');
  }

  async list() {
    return this.refuse('list');
  }

  async filePaths() {
    return this.refuse('filePaths');
  }

  file(name) {
    const held = this.children.find((c) => c.name === name);
    if (held instanceof DefaultFile) return held;
    if (held !== undefined) throw new Error(`${this.path}: '${name}' is a ${held.constructor.name}, not a file`);
    const created = new this.fileKind().init({
      name: name,
    });
    this.add(created);
    return created;
  }

  folder(name) {
    const held = this.children.find((c) => c.name === name);
    if (held instanceof DefaultFolder) return held;
    if (held !== undefined) throw new Error(`${this.path}: '${name}' is a ${held.constructor.name}, not a folder`);
    const created = new this.folderKind().init({
      name: name,
    });
    this.add(created);
    return created;
  }

  get fileKind() {
    return DefaultFile;
  }

  get folderKind() {
    return DefaultFolder;
  }

  refuse(operation) {
    throw new Error(`${this.constructor.name}.${operation}(): the folder-unit contract has no I/O here — use NodeJSFolder (Node) or BrowserFolder (browser) for '${this.path}'`);
  }
}

DefaultFolder.start();
