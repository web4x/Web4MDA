import { ItemModel } from './ItemModel.class.js';

export class ParameterModel extends ItemModel {
  type: string = '';
  defaultValue: string = '';
  isOptional: boolean = false;
  isRest: boolean = false;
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
