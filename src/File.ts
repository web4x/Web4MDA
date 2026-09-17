import { Unit } from './Unit.js';

/**
 * File — "in linux everything is a file, and files implement Unit" (Tron): the contract of a file — a Unit (uuid)
 * with a `path`. Later (MimeType-class-first law) a File owns its binary, parser and MimeType. A Thinglish interface;
 * DefaultFile is its default component, and every UcpComponent is a File through Folder.
 */
export abstract class File extends Unit {
  constructor() {
    super();
  }

  abstract get path(): string;
}
