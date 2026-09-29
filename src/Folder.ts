import { Container } from './Container.js';
import { File } from './File.js';
import { Interface } from './Interface.js';
import { Tree } from './Tree.js';

/**
 * Folder — the contract of a file that CONTAINS files (Tron: "Folder extends File; Folder implements Container"):
 * a File that is a Container<File> — a tree node (`parent`) whose `children` are Files; since a Folder IS a File,
 * sub-folders are children too. A Thinglish interface. Tron: "all ucpComponents are folders holding their unit
 * class and model files" — so UcpComponent implements it, and DefaultFolder is its default component.
 */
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

  /** Root → self, walking `parent` (spec/eamd-ucp.md rule 1): a Folder has no stored path. */
  abstract get breadcrumb(): Folder[];
}
