import { Container } from './Container.interface.js';
import { File } from './File.class.js';
import { Interface } from './Interface.class.js';

export class Folder extends File implements Container<File> {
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
