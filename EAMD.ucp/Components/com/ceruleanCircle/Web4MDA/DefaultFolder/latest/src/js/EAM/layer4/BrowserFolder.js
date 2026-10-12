import { BrowserFile } from '../../../../../../DefaultFile/latest/src/js/EAM/layer4/BrowserFile.js';
import { DefaultFile } from '../../../../../../DefaultFile/latest/src/js/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../layer2/DefaultFolder.js';
import { FileModel } from '../../../../../../latest/src/js/EAM/layer3/FileModel.js';
import { FileServer } from '../layer2/FileServer.js';
import { Interface } from '../../../../../../latest/src/js/EAM/layer2/Interface.js';
import { Process } from '../../../../../../latest/src/js/EAM/layer3/Process.js';

export class BrowserFolder extends DefaultFolder {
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
    return [Process];
  }

  static get typeArguments() {
    return { UcpComponent: [FileModel] };
  }

  async exists() {
    return (await FileServer.ask(this, 'folder.exists')) === true;
  }

  existsSync() {
    return this.refuse('existsSync');
  }

  async remove() {
    await FileServer.ask(this, 'folder.remove');
    return this;
  }

  async create() {
    await FileServer.ask(this, 'folder.create');
    return this;
  }

  async list() {
    const entries = await FileServer.entries(this);
    return entries.map((e) => (e.kind === 'folder' ? this.folder(e.name) : this.file(e.name)));
  }

  get fileKind() {
    return BrowserFile;
  }

  get folderKind() {
    return BrowserFolder;
  }
}

BrowserFolder.start();
