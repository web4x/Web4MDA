import { FileModel } from './FileModel.class.js';
import { Model } from './Model.class.js';
import { UcpUnit } from './UcpUnit.class.js';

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
