import { FileModel } from './FileModel.class.js';
import { Folder } from './Folder.interface.js';
import { Interface } from './Interface.class.js';
import { Model } from './Model.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export class DefaultFolder extends UcpComponent {
  constructor() {
    super();
  }

  static get implements() {
    return [...new Set([...super.implements, Folder])];
  }

  defaultModel() {
    return new FileModel();
  }
}
