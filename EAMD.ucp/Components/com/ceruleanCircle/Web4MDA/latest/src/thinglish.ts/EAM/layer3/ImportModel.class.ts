import { ItemModel } from './ItemModel.class.js';

export class ImportModel extends ItemModel {
  declaredBy: string = '';
  isInterface: boolean = false;
  isTypeOnly: boolean = false;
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
