import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';

export class ThinglishParserModel extends ItemModel {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }

  static get component() {
    return 'Web4MDA.ThinglishParser';
  }
}
