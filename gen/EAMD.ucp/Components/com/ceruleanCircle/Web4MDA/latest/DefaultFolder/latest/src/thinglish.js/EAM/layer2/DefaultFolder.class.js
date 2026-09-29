import { FileModel } from '../../../../../../src/thinglish.js/EAM/layer3/FileModel.class.js';
import { Folder } from '../../../../../../src/thinglish.js/EAM/layer3/Folder.interface.js';
import { Interface } from '../../../../../../src/thinglish.js/EAM/layer2/Interface.class.js';
import { UcpComponent } from '../../../../../../src/thinglish.js/EAM/layer2/UcpComponent.class.js';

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
