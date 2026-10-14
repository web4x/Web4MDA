import { Defaults } from '../layer2/Defaults.js';
import { ItemModel } from './ItemModel.js';

export class RelationshipModel extends ItemModel {
  kind = '';
  source = '';
  target = '';
  multiplicity = '';
  redefines = '';
  type = '';
  visibility = 'public';
  initializer = '';
  isTypeOnly = false;
  position = Defaults.position;
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
