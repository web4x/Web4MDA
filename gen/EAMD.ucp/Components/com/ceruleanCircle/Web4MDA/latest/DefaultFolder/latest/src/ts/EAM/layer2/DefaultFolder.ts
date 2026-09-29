import { FileModel } from '../../../../../../src/ts/EAM/layer3/FileModel.js';
import { Folder } from '../../../../../../src/ts/EAM/layer3/Folder.js';
import { Interface } from '../../../../../../src/ts/EAM/layer2/Interface.js';
import { UcpComponent } from '../../../../../../src/ts/EAM/layer2/UcpComponent.js';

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
