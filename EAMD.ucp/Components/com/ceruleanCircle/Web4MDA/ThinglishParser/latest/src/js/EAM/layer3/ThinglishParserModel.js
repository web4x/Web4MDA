import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';

export class ThinglishParserModel extends ItemModel {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.ThinglishParser';
  }
}
