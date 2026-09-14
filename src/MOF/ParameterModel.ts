import { Model } from '../Model.js';

/** The model of one method parameter of an M1 class. */
export class ParameterModel extends Model {
  name = '';
  type = '';
  defaultValue = '';

  constructor() {
    super();
  }
}
