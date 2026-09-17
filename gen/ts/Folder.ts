import { Container } from './Container.js';
import { File } from './File.js';
import { Interface } from './Interface.js';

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
