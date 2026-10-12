import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/js/EAM/layer2/DefaultFolder.js';
import { Ior } from '../../../../../../Ior/latest/src/js/EAM/layer2/Ior.js';
import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';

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
