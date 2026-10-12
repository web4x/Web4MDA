import { ItemModel } from './ItemModel.js';

/**
 * The model of a File: its identity (`name` is the file name). It stores NO path — where a file is follows from
 * its parent chain (spec/eamd-ucp.md rule 1). Its MimeType arrives with the MimeType-class-first law.
 */
export class FileModel extends ItemModel {

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
