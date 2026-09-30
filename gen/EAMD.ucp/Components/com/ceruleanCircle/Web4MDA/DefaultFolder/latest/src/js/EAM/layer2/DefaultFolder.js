import { FileModel } from '../../../../../../latest/src/js/EAM/layer3/FileModel.js';
import { Folder } from '../../../../../../latest/src/js/EAM/layer3/Folder.js';
import { Interface } from '../../../../../../latest/src/js/EAM/layer2/Interface.js';
import { UcpComponent } from '../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';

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
