import { Container } from './Container.interface.js';
import { File } from './File.class.js';
import { Interface } from './Interface.class.js';

export class Folder extends File {
  children = [];
  constructor() {
    super();
  }

  static get implements() {
    return [...super.implements, Container];
  }

  static get typeArguments() {
    return { Container: [File] };
  }
}
