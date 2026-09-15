import { ItemModel } from './ItemModel.js';

/** The model of one method parameter of an M1 class. */
export class ParameterModel extends ItemModel {
  type = '';
  defaultValue = '';

  constructor() {
    super();
  }
}
