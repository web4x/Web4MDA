import { Container } from './Container.interface.js';
import { File } from './File.class.js';
import { Interface } from './Interface.class.js';
import { Tree } from './Tree.interface.js';

export class Folder extends File {
  parent = undefined;
  children = [];
  constructor() {
    super();
  }

  static get implements() {
    return [...super.implements, Container];
  }

  static get typeArguments() {
    return { Container: [Folder] };
  }
}
