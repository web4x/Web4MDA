import { ItemModel } from './ItemModel.js';

/** The model of one method parameter of an M1 class. `isOptional` renders as OOSH `<?name>`; `defaultValue` as `<name:default>`. */
export class ParameterModel extends ItemModel {
  type = '';
  defaultValue = '';
  isOptional = false;

  constructor() {
    super();
  }
}
