import { Container } from './Container.interface.js';
import { File } from './File.class.js';
import { Interface } from './Interface.class.js';
import { Tree } from './Tree.interface.js';

export class Folder extends File implements Container<File> {
  parent: Tree | undefined = undefined;
  children: File[] = [];
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [...super.implements, Container];
  }

  static get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { Container: [File] };
  }
}
