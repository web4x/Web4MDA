import { ItemModel } from './ItemModel.js';

export class Web4MDAModel extends ItemModel {
  override name = 'Web4MDA';
  override displayName = 'Web4 MDA';
  override icon = 'symbol-structure';
  override badge = 'M1';
  override description = 'Web4 Model-Driven Architecture';
  version = '0.1.0';
  constructor() {
    super();
  }
}
