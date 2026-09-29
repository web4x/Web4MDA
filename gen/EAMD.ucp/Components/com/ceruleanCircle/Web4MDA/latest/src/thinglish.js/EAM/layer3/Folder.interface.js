import { Container } from './Container.interface.js';
import { File } from '../../../../DefaultFile/latest/src/thinglish.js/EAM/layer3/File.interface.js';
import { Interface } from '../layer2/Interface.class.js';
import { Tree } from './Tree.interface.js';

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

  get parent() {
    throw new Error('Folder.parent: interface member');
  }

  get children() {
    throw new Error('Folder.children: interface member');
  }

  get breadcrumb() {
    throw new Error('Folder.breadcrumb: interface member');
  }
}
