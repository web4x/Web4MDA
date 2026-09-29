import { Container } from './Container.js';
import { File } from './File.js';
import { Interface } from './Interface.js';
import { Tree } from './Tree.js';

export abstract class Folder extends File implements Container<File> {
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [Container];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { Container: [File] };
  }

  abstract get parent(): Tree | undefined;

  abstract get children(): File[];

  abstract get breadcrumb(): Folder[];
}
