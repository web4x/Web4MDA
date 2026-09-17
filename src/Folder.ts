import { Container } from './Container.js';
import { File } from './File.js';
import { Interface } from './Interface.js';

/**
 * Folder — a File that CONTAINS files (Tron: "Folder extends File; Folder implements Container", and: "we do not want
 * a folder-only tree"): a complete component (a File) that ADDS the Container capability — `children` are its Files
 * (0..n), and since a Folder IS a File, sub-folders are children too: ONE collection holds the whole filesystem tree.
 * Its `parent` (from Component/Tree) is the Folder it sits in.
 */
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
