import { File } from '../layer3/File.js';
import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';
import { Interface } from '../../../../../../latest/src/ts/EAM/layer2/Interface.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

export class DefaultFile extends UcpComponent<FileModel> implements File {
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [File];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileModel] };
  }
}

DefaultFile.start();
