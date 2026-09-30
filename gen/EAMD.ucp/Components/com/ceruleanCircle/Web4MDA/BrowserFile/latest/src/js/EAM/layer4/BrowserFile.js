import { DefaultFile } from '../../../../../../DefaultFile/latest/src/js/EAM/layer2/DefaultFile.js';
import { FileModel } from '../../../../../../latest/src/js/EAM/layer3/FileModel.js';
import { FileServer } from '../../../../../../FileServer/latest/src/js/EAM/layer2/FileServer.js';
import { Interface } from '../../../../../../latest/src/js/EAM/layer2/Interface.js';
import { Process } from '../../../../../../latest/src/js/EAM/layer3/Process.js';

export class BrowserFile extends DefaultFile {
  constructor() {
    super();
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
}

BrowserFile.start();
