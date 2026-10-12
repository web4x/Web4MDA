import { File } from '../../../../../DefaultFile/latest/src/ts/EAM/layer3/File.js';

/**
 * Folder — a File that CONTAINS files (Tron: "a tree is a container, and so is a Folder"): it narrows the leaf's
 * `children` to Files and can `add` one; since a Folder IS a File, sub-folders are children too. A Thinglish
 * interface. Tron: "all ucpComponents are folders" — UcpComponent implements it, DefaultFolder is its default component.
 */
export abstract class Folder extends File {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  abstract override get children(): readonly File[];

  abstract add(child: File): this;
}
