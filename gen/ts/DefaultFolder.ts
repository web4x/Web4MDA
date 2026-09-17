import { FileModel } from './FileModel.js';
import { Folder } from './Folder.js';
import { Interface } from './Interface.js';
import { Model } from './Model.js';
import { UcpComponent } from './UcpComponent.js';

export class DefaultFolder extends UcpComponent implements Folder {
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [...new Set([...super.implements, Folder])];
  }

  protected override defaultModel(): Model {
    return new FileModel();
  }
}
