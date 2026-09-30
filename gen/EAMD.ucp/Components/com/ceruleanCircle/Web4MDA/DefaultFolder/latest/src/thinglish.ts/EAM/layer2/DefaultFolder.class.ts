import { FileModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/FileModel.class.js';
import { Folder } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/Folder.interface.js';
import { Interface } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/Interface.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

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
