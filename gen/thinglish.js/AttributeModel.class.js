import { ItemModel } from './ItemModel.class.js';

export class AttributeModel extends ItemModel {
  type = '';
  visibility = 'public';
  initializer = '';
  isOverride = false;
  constructor() {
    super();
  }
}
