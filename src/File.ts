import { FileModel } from './FileModel.js';
import { Model } from './Model.js';
import { UcpUnit } from './UcpUnit.js';

/**
 * File — "in linux everything is a file, and files implement Unit" (Tron). A File is a UcpUnit: it has a model
 * (FileModel: name, path) and therefore a uuid. It is NOT a component and NOT a container — only a Folder contains.
 * Later (MimeType-class-first law) a File owns its binary, parser and MimeType through its model; nothing here forbids that.
 */
export class File extends UcpUnit {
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
