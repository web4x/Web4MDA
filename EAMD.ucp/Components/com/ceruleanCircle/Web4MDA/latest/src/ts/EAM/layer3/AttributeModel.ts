import { ItemModel } from './ItemModel.js';

/** The model of one attribute of an M1 class. */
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
