import { ItemModel } from './ItemModel.class.js';

export abstract class FieldModel extends ItemModel {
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

  abstract get isState(): boolean;
}
