import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';

export class FileServerModel extends ItemModel {
  port = 0;
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }

  static get component() {
    return 'Web4MDA.DefaultFolder';
  }
}
