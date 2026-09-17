import { File } from './File.js';
import { FileModel } from './FileModel.js';
import { Interface } from './Interface.js';
import { Model } from './Model.js';
import { UcpComponent } from './UcpComponent.js';

export class DefaultFile extends UcpComponent {
  constructor() {
    super();
  }

  static get implements() {
    return [...new Set([...super.implements, File])];
  }

  defaultModel() {
    return new FileModel();
  }
}
