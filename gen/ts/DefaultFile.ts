import { File } from './File.js';
import { FileModel } from './FileModel.js';
import { Interface } from './Interface.js';
import { Model } from './Model.js';
import { UcpComponent } from './UcpComponent.js';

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
