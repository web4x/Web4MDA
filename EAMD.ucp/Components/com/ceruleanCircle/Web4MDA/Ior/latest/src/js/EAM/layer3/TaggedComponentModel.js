import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';

export class TaggedComponentModel extends ItemModel {
  tag = 0;
  data = '';
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA.Ior';
  }

  static get component() {
    return 'Web4MDA.Ior';
  }
}
