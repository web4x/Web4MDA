import { FileModel } from './FileModel.js';
import { Model } from './Model.js';
import { UcpComponent } from './UcpComponent.js';

/**
 * File — "in linux everything is a file" (Tron): a COMPLETE component — a UcpComponent with a FileModel (name = the
 * file name, path), so it is a Unit (uuid), Displayable (name, icon, …) and a Component (a tree node with a parent:
 * the Folder it lives in). It does NOT contain — only a Folder does. Later (MimeType-class-first law) a File owns
 * its binary, parser and MimeType through its model; nothing here forbids that.
 */
export class File extends UcpComponent {
  constructor() {
    super();
  }

  get path(): string {
    return this.model instanceof FileModel ? this.model.path : '';
  }

  protected override defaultModel(): Model {
    return new FileModel();
  }
}
