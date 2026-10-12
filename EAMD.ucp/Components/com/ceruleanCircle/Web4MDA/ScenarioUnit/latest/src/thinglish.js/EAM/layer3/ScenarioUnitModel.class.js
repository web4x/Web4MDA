import { Link } from '../../../../../../Link/latest/src/thinglish.js/EAM/layer2/Link.class.js';
import { Ior } from '../../../../../../Ior/latest/src/thinglish.js/EAM/layer2/Ior.class.js';
import { ItemModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/ItemModel.class.js';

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
