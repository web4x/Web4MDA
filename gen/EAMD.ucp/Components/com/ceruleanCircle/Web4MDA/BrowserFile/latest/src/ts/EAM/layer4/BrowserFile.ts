import { DefaultFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';
import { FileServer } from '../../../../../../FileServer/latest/src/ts/EAM/layer2/FileServer.js';
import { Interface } from '../../../../../../latest/src/ts/EAM/layer2/Interface.js';
import { Process } from '../../../../../../latest/src/ts/EAM/layer3/Process.js';

export class BrowserFile extends DefaultFile implements Process {
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [Process];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileModel] };
  }

  override async read(): Promise<string> {
    return String(await FileServer.ask(this, 'file.read'));
  }

  override async write(text: string): Promise<this> {
    await FileServer.ask(this, 'file.write', text);
    return this;
  }

  override async exists(): Promise<boolean> {
    return (await FileServer.ask(this, 'file.exists')) === true;
  }

  override async remove(): Promise<this> {
    await FileServer.ask(this, 'file.remove');
    return this;
  }
}

BrowserFile.start();
