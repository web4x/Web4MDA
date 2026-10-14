import { Defaults } from '../layer2/Defaults.class.js';
import { FieldModel } from './FieldModel.class.js';

export class StateModel extends FieldModel {
  position: number = Defaults.position;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  get isState(): true {
    return true;
  }
}
