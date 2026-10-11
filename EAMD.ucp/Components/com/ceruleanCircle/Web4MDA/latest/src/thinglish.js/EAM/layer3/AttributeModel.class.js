import { ItemModel } from './ItemModel.class.js';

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

  static get namespace() {
    return 'Web4MDA';
  }

  static get component() {
    return 'Web4MDA';
  }
}
