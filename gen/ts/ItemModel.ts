import { TypedModel } from './TypedModel.js';

export abstract class ItemModel extends TypedModel {
  displayName = '';
  icon = '';
  badge = '';
  description = '';
  constructor() {
    super();
  }
}
