import { Container } from './Container.js';
import { File } from './File.js';
import { Interface } from './Interface.js';
import { Tree } from './Tree.js';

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
