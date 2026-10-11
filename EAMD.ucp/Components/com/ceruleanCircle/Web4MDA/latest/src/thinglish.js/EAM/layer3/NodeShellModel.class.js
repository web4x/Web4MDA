import { ItemModel } from './ItemModel.class.js';

export class NodeShellModel extends ItemModel {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }

  static get component() {
    return 'Web4MDA';
  }
}
