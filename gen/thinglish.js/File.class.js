import { FileModel } from './FileModel.class.js';
import { Model } from './Model.class.js';
import { UcpComponent } from './UcpComponent.class.js';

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
