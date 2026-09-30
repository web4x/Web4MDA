import { DefaultFile } from '../../../../../../DefaultFile/latest/src/thinglish.js/EAM/layer2/DefaultFile.class.js';
import { FileModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/FileModel.class.js';
import { FileServer } from '../../../../../../FileServer/latest/src/thinglish.js/EAM/layer2/FileServer.class.js';
import { Interface } from '../../../../../../latest/src/thinglish.js/EAM/layer2/Interface.class.js';
import { Process } from '../../../../../../latest/src/thinglish.js/EAM/layer3/Process.interface.js';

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
