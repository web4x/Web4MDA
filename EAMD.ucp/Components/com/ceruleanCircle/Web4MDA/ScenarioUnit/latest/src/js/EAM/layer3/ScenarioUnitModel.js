import { Link } from '../../../../../../Link/latest/src/js/EAM/layer2/Link.js';
import { Ior } from '../../../../../../Ior/latest/src/js/EAM/layer2/Ior.js';
import { ItemModel } from '../../../../../../latest/src/js/EAM/layer3/ItemModel.js';

export class ScenarioUnitModel extends ItemModel {
  model = {};
  ior = undefined;
  ownerIor = undefined;
  links = [];
  copies = [];
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.ScenarioUnit';
  }

  static get referenceEnds() {
    return { ior: Ior, ownerIor: Ior, links: Link, copies: Ior };
  }
}
