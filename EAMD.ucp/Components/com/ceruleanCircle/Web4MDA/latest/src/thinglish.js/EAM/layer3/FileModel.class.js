import { ItemModel } from './ItemModel.class.js';

export class FileModel extends ItemModel {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }
}
