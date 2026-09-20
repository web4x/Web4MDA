import { ItemModel } from './ItemModel.js';

export class ImportModel extends ItemModel {
  from = '';
  isInterface = false;
  isTypeOnly = false;
  constructor() {
    super();
  }
}
