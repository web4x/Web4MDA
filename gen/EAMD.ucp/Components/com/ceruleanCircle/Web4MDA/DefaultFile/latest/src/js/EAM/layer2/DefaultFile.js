import { File } from '../layer3/File.js';
import { FileModel } from '../../../../../../latest/src/js/EAM/layer3/FileModel.js';
import { Interface } from '../../../../../../latest/src/js/EAM/layer2/Interface.js';
import { UcpComponent } from '../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';

export class DefaultFile extends UcpComponent {
  constructor() {
    super();
  }

  static get implements() {
    return [File];
  }

  static get typeArguments() {
    return { UcpComponent: [FileModel] };
  }
}

DefaultFile.start();
