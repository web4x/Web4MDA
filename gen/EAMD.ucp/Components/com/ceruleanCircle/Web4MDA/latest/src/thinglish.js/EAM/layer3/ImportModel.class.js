import { ItemModel } from './ItemModel.class.js';

export class ImportModel extends ItemModel {
  declaredBy = '';
  isInterface = false;
  isTypeOnly = false;
  constructor() {
    super();
  }
}
