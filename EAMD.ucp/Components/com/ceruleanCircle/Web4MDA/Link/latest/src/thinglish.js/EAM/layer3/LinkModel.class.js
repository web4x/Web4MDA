import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.js/EAM/layer2/DefaultFolder.class.js';
import { Ior } from '../../../../../../Ior/latest/src/thinglish.js/EAM/layer2/Ior.class.js';
import { ItemModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/ItemModel.class.js';

export class LinkModel extends ItemModel {
  folder = undefined;
  ior = undefined;
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Link';
  }

  static get referenceEnds() {
    return { folder: DefaultFolder, ior: Ior };
  }
}
