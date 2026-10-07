import { ItemModel } from './ItemModel.class.js';

export class SpecIterationModel extends ItemModel {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }
}
