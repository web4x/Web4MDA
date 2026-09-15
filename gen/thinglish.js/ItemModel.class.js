import { TypedModel } from './TypedModel.class.js';

export class ItemModel extends TypedModel {
  displayName = '';
  icon = '';
  badge = '';
  description = '';
  constructor() {
    super();
  }
}
