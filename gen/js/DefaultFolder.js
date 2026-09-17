import { FileModel } from './FileModel.js';
import { Folder } from './Folder.js';
import { Interface } from './Interface.js';
import { Model } from './Model.js';
import { UcpComponent } from './UcpComponent.js';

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
