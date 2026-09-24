import { ItemModel } from './ItemModel.class.js';

export class NpmDependencyModel extends ItemModel {
  range = '';
  isDev = false;
  constructor() {
    super();
  }
}
