import { FileModel } from './FileModel.js';
import { Model } from './Model.js';
import { UcpUnit } from './UcpUnit.js';

export class File extends UcpUnit {
  constructor() {
    super();
  }

  get path() {
    return this.model instanceof FileModel ? this.model.path : '';
  }

  defaultModel() {
    return new FileModel();
  }
}
