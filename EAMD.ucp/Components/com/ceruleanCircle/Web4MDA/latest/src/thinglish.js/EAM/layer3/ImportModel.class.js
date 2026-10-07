import { ItemModel } from './ItemModel.class.js';

export class ImportModel extends ItemModel {
  declaredBy = '';
  isInterface = false;
  isTypeOnly = false;
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }
}
