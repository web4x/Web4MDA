import { ItemModel } from './ItemModel.class.js';

export class AttributeModel extends ItemModel {
  type = '';
  visibility: 'public' | 'protected' | 'private' = 'public';
  initializer = '';
  isOverride = false;
  isStatic = false;
  isReadonly = false;
  constructor() {
    super();
  }
}
