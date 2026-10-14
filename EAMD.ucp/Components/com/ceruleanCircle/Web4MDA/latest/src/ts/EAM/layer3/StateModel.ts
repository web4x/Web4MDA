import { Defaults } from '../layer2/Defaults.js';
import { FieldModel } from './FieldModel.js';

/**
 * The model of one STATE field of a behaviour class (oopPO ruling 1): what the object holds while it runs — a cache, a
 * handle, a loaded reference — owned by its class's own `states` list, never by its attributes. It is rendered verbatim
 * (its type and initializer as declared, no primitive rule) at its DECLARED `position` among the class's fields; it is
 * never part of the scenario unit. A SIBLING of `AttributeModel` under `FieldModel` (oopPO STATE ruling 2): `isState` is the
 * literal `true`, so tsc rejects a state wherever an attribute is required.
 */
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
