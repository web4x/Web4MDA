import { ItemModel } from './ItemModel.js';

/** The model of one attribute of an M1 class. */
export class AttributeModel extends ItemModel {
  type = '';
  visibility: 'public' | 'protected' | 'private' = 'public';
  initializer = '';
  fallbacks: string[] = [];
  isOverride = false;
  isStatic = false;
  isReadonly = false;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
