import { ItemModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/ItemModel.class.js';

export class OoshUnitModel extends ItemModel {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }

  static get component() {
    return 'Web4MDA.OoshUnit';
  }
}
