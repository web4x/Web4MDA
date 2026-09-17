import { File } from './File.interface.js';
import { FileModel } from './FileModel.class.js';
import { Interface } from './Interface.class.js';
import { Model } from './Model.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export class DefaultFile extends UcpComponent implements File {
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [...new Set([...super.implements, File])];
  }

  protected override defaultModel(): Model {
    return new FileModel();
  }
}
