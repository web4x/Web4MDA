import { Container } from './Container.interface.js';
import { File } from './File.interface.js';
import { Interface } from './Interface.class.js';
import { Tree } from './Tree.interface.js';

export abstract class Folder extends File implements Container<File> {
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [...new Set([...super.implements, Container])];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { ...super.typeArguments, Container: [File] };
  }

  abstract get parent(): Tree | undefined;

  abstract get children(): File[];
}
