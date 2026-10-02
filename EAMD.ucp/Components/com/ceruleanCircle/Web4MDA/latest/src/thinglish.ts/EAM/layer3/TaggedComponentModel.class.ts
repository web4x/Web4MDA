import { ItemModel } from './ItemModel.class.js';

export class TaggedComponentModel extends ItemModel {
  tag = 0;
  data = '';
  constructor() {
    super();
  }
}
