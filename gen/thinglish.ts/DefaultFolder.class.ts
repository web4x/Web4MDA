import { FileModel } from './FileModel.class.js';
import { Folder } from './Folder.interface.js';
import { Interface } from './Interface.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export class DefaultFolder extends UcpComponent<FileModel> implements Folder {
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [Folder];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileModel] };
  }
}

DefaultFolder.start();
