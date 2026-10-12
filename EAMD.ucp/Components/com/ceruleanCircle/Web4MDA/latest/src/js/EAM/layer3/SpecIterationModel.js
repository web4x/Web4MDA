import { ItemModel } from './ItemModel.js';

export class SpecIterationModel extends ItemModel {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
