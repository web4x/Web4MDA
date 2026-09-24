import { File } from './File.interface.js';
import { FileModel } from './FileModel.class.js';
import { Interface } from './Interface.class.js';
import { UcpComponent } from './UcpComponent.class.js';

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
