import { Tree } from '../../../../../../latest/src/ts/EAM/layer3/Tree.js';

/**
 * File — a tree LEAF (Tron, 2026-09-30: "files are tree leaves with no children … a file is not a unit"): a Tree
 * whose `children` are always empty — by VALUE, not by type, so a Folder can narrow them — with a derived `path`.
 * NOT a Unit: a raw file (what a Node.js fs file is) has no uuid. `UcpUnit extends File implements Unit` is the file
 * that is ALSO a unit. Later (MimeType-class-first law) a File owns its binary, parser and MimeType. A Thinglish interface.
 */
export abstract class File extends Tree {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.DefaultFile';
  }

  abstract get path(): string;
}
