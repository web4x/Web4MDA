import { Container } from './Container.interface.js';
import { File } from './File.interface.js';
import { Interface } from './Interface.class.js';
import { Tree } from './Tree.interface.js';

export class Folder extends File {
  constructor() {
    super();
  }

  static get implements() {
    return [...new Set([...super.implements, Container])];
  }

  static get typeArguments() {
    return { ...super.typeArguments, Container: [File] };
  }

  get parent() {
    throw new Error('Folder.parent: interface member');
  }

  get children() {
    throw new Error('Folder.children: interface member');
  }
}
