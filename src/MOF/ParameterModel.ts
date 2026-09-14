import { TypedModel } from '../TypedModel.js';

/** The model of one method parameter of an M1 class. */
export class ParameterModel extends TypedModel {
  type = '';
  defaultValue = '';

  constructor() {
    super();
  }
}
