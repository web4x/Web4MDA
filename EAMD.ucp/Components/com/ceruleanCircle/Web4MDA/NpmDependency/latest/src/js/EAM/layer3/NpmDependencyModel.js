import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';

export class NpmDependencyModel extends ItemModel {
  range = '';
  isDev = false;
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }

  static get component() {
    return 'Web4MDA.NpmDependency';
  }
}
