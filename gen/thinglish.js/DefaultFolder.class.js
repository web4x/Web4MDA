import { FileModel } from './FileModel.class.js';
import { Folder } from './Folder.interface.js';
import { Interface } from './Interface.class.js';
import { UcpComponent } from './UcpComponent.class.js';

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
