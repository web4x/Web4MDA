import { ItemModel } from './ItemModel.js';

export class NodeShellModel extends ItemModel {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }
}
