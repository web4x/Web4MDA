import { FileModel } from './FileModel.js';
import { Model } from './Model.js';
import { UcpComponent } from './UcpComponent.js';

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
