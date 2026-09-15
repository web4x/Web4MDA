import { ItemModel } from './ItemModel.js';

export class ParameterModel extends ItemModel {
  type = '';
  defaultValue = '';
  isOptional = false;
  constructor() {
    super();
  }
}
