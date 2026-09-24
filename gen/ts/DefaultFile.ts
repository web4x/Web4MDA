import { File } from './File.js';
import { FileModel } from './FileModel.js';
import { Interface } from './Interface.js';
import { UcpComponent } from './UcpComponent.js';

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
