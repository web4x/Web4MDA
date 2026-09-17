import { FileModel } from './FileModel.js';
import { Folder } from './Folder.js';
import { Interface } from './Interface.js';
import { Model } from './Model.js';
import { UcpComponent } from './UcpComponent.js';

/**
 * DefaultFolder — the default Folder component (Tron: "defaultFolder implementing folder … being a ucpComponent"):
 * a UcpComponent whose model is a FileModel (name, path) and whose children are the Files it holds — the
 * filesystem tree, ONE collection for files and sub-folders.
 */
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
