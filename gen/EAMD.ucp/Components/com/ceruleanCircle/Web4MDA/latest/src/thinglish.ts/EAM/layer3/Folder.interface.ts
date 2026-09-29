import { Container } from './Container.interface.js';
import { File } from '../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer3/File.interface.js';
import { Interface } from '../layer2/Interface.class.js';
import { Tree } from './Tree.interface.js';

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
