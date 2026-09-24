import { ItemModel } from './ItemModel.js';

export class NpmDependencyModel extends ItemModel {
  range = '';
  isDev = false;
  constructor() {
    super();
  }
}
