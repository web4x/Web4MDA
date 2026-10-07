import { ItemModel } from './ItemModel.js';

export class FileModel extends ItemModel {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }
}
