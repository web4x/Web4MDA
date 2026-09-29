import { Container } from './Container.js';
import { File } from '../../../../DefaultFile/latest/src/js/EAM/layer3/File.js';
import { Interface } from '../layer2/Interface.js';
import { Tree } from './Tree.js';

export class Folder extends File {
  constructor() {
    super();
  }

  static get implements() {
    return [Container];
  }

  static get typeArguments() {
    return { Container: [File] };
  }
}
