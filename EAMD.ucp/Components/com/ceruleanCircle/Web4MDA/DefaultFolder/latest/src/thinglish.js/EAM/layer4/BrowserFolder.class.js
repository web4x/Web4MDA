import { BrowserFile } from '../../../../../../DefaultFile/latest/src/thinglish.js/EAM/layer4/BrowserFile.class.js';
import { DefaultFile } from '../../../../../../DefaultFile/latest/src/thinglish.js/EAM/layer2/DefaultFile.class.js';
import { DefaultFolder } from '../layer2/DefaultFolder.class.js';
import { FileModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/FileModel.class.js';
import { FileServer } from '../layer2/FileServer.class.js';
import { Interface } from '../../../../../../latest/src/thinglish.js/EAM/layer2/Interface.class.js';
import { Process } from '../../../../../../latest/src/thinglish.js/EAM/layer3/Process.interface.js';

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
