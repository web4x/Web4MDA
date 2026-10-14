import { Defaults } from '../layer2/Defaults.js';
import { FieldModel } from './FieldModel.js';

export class StateModel extends FieldModel {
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

  get isState() {
    return true;
  }
}
