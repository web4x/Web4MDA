import { ItemModel } from './ItemModel.js';

/** The model of a File: its identity (`name` is the file name) and where it is (`path`). Its MimeType arrives with the MimeType-class-first law. */
export class FileModel extends ItemModel {
  path = '';

  constructor() {
    super();
  }
}
