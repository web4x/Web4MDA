import { TypedModel } from './TypedModel.class.js';

export abstract class ItemModel extends TypedModel {
  displayName = '';
  icon = '';
  badge = '';
  description = '';
  constructor() {
    super();
  }
}
