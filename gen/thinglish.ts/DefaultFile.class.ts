import { File } from './File.interface.js';
import { FileModel } from './FileModel.class.js';
import { Interface } from './Interface.class.js';
import { UcpComponent } from './UcpComponent.class.js';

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
