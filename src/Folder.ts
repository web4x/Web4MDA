import { Container } from './Container.js';
import { File } from './File.js';
import { Interface } from './Interface.js';
import { Tree } from './Tree.js';

/**
 * Folder — a File that CONTAINS folders (Tron: "Folder extends File; Folder implements Container<Folder> — folders
 * contain folders and are files"): a Container<Folder>, hence a Tree node — `parent` is the Folder it sits in (0..1),
 * `children` are its sub-Folders (0..n). That is the directory tree, from three interfaces. Where a folder's plain
 * (non-folder) Files hang is an open question for Tron (spec/ucp.md).
 */
export class Folder extends File implements Container<Folder> {
  parent: Tree | undefined = undefined;
  children: Folder[] = [];

  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [...super.implements, Container];
  }

  static get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { Container: [Folder] };
  }
}
