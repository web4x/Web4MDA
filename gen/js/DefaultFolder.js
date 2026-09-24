import { FileModel } from './FileModel.js';
import { Folder } from './Folder.js';
import { Interface } from './Interface.js';
import { UcpComponent } from './UcpComponent.js';

export class DefaultFolder extends UcpComponent {
  constructor() {
    super();
  }

  static get implements() {
    return [Folder];
  }

  static get typeArguments() {
    return { UcpComponent: [FileModel] };
  }
}

DefaultFolder.start();
