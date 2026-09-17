import { Container } from './Container.js';
import { File } from './File.js';
import { Interface } from './Interface.js';
import { Tree } from './Tree.js';

/**
 * Folder — a File that CONTAINS files (Tron: "Folder extends File; Folder implements Container" — and, settling it,
 * "we do not want a folder-only tree"): a Container<File>, hence a Tree node — `parent` is the Folder it sits in
 * (0..1), `children` are its Files (0..n), and since a Folder IS a File, sub-folders are children too: ONE
 * collection holds the whole filesystem tree, from three interfaces.
 */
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
