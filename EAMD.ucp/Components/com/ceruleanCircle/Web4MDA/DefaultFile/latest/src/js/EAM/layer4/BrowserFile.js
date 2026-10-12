import { DefaultFile } from '../layer2/DefaultFile.js';
import { FileModel } from '../../../../../../latest/src/js/EAM/layer3/FileModel.js';
import { FileServer } from '../../../../../../DefaultFolder/latest/src/js/EAM/layer2/FileServer.js';
import { Interface } from '../../../../../../latest/src/js/EAM/layer2/Interface.js';
import { Process } from '../../../../../../latest/src/js/EAM/layer3/Process.js';

export class BrowserFile extends DefaultFile {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.DefaultFile';
  }

  static get implements() {
    return [Process];
  }

  static get typeArguments() {
    return { UcpComponent: [FileModel] };
  }

  async read() {
    return String(await FileServer.ask(this, 'file.read'));
  }

  async write(text) {
    await FileServer.ask(this, 'file.write', text);
    return this;
  }

  async exists() {
    return (await FileServer.ask(this, 'file.exists')) === true;
  }

  async remove() {
    await FileServer.ask(this, 'file.remove');
    return this;
  }

  async link(_target) {
    return this.refuse('link');
  }

  async copyTo(_target) {
    return this.refuse('copyTo');
  }
}

BrowserFile.start();
