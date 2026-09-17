import { FileModel } from './FileModel.class.js';
import { Folder } from './Folder.interface.js';
import { Interface } from './Interface.class.js';
import { Model } from './Model.class.js';
import { UcpComponent } from './UcpComponent.class.js';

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
