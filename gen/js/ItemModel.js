import { TypedModel } from './TypedModel.js';

export class ItemModel extends TypedModel {
  displayName = '';
  icon = '';
  badge = '';
  description = '';
  constructor() {
    super();
  }
}
