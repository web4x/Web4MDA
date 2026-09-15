import { ItemModel } from './ItemModel.class.js';

export class ParameterModel extends ItemModel {
  type = '';
  defaultValue = '';
  isOptional = false;
  constructor() {
    super();
  }
}
