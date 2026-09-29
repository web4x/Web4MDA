import { FileModel } from '../../../../../../src/js/EAM/layer3/FileModel.js';
import { Folder } from '../../../../../../src/js/EAM/layer3/Folder.js';
import { Interface } from '../../../../../../src/js/EAM/layer2/Interface.js';
import { UcpComponent } from '../../../../../../src/js/EAM/layer2/UcpComponent.js';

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
