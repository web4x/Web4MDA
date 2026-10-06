import { ItemModel } from './ItemModel.js';

export class AttributeModel extends ItemModel {
  type = '';
  visibility = 'public';
  initializer = '';
  fallbacks = [];
  isOverride = false;
  isStatic = false;
  isReadonly = false;
  constructor() {
    super();
  }
}
