import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';
import { Folder } from '../../../../../../latest/src/ts/EAM/layer3/Folder.js';
import { Interface } from '../../../../../../latest/src/ts/EAM/layer2/Interface.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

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
