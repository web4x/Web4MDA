import { Container } from './Container.js';
import { File } from './File.js';
import { Interface } from './Interface.js';
import { Tree } from './Tree.js';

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
}
