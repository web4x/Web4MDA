import { File } from './File.js';
import { FileModel } from './FileModel.js';
import { Interface } from './Interface.js';
import { Model } from './Model.js';
import { UcpComponent } from './UcpComponent.js';

/**
 * DefaultFile — the default File component (Tron: "defaultFile implementing file … being a ucpComponent"): a
 * UcpComponent whose model is a FileModel (name = the file name, path). Like every component it is a Folder
 * (holding its unit class + model files); what makes it a *file* is the File contract it declares.
 */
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
