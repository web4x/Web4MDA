import { ItemModel } from './ItemModel.js';

/** The model of one method parameter of an M1 class. `isOptional` renders as OOSH `<?name>`; `defaultValue` as `<name:default>`; `isRest` as ES/TS `...name`. */
export class ParameterModel extends ItemModel {
  type: string = '';
  defaultValue: string = '';
  isOptional: boolean = false;
  isRest: boolean = false;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
