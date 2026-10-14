import { ItemModel } from './ItemModel.class.js';

export class FieldModel extends ItemModel {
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
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  get isState() {
    throw new Error('FieldModel.isState: interface member');
  }
}
