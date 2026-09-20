import { ItemModel } from './ItemModel.class.js';

export class ImportModel extends ItemModel {
  from = '';
  isInterface = false;
  isTypeOnly = false;
  constructor() {
    super();
  }
}
