import { ItemModel } from './ItemModel.js';

/** The model of one attribute of an M1 class. */
export class AttributeModel extends ItemModel {
  type: string = '';
  visibility: 'public' | 'protected' | 'private' = 'public';
  initializer: string = '';
  fallbacks: string[] = [];
  isOverride: boolean = false;
  isStatic: boolean = false;
  isReadonly: boolean = false;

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
