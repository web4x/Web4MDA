import { FileModel } from './FileModel.js';
import { Model } from './Model.js';
import { UcpComponent } from './UcpComponent.js';

export class File extends UcpComponent {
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
