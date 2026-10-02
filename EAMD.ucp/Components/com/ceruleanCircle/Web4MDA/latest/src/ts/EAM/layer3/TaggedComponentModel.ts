import { ItemModel } from './ItemModel.js';

export class TaggedComponentModel extends ItemModel {
  tag = 0;
  data = '';
  constructor() {
    super();
  }
}
