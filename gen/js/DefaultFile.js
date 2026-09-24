import { File } from './File.js';
import { FileModel } from './FileModel.js';
import { Interface } from './Interface.js';
import { UcpComponent } from './UcpComponent.js';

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
