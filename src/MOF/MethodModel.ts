import { Model } from '../Model.js';
import { ParameterModel } from './ParameterModel.js';

/** The model of one method of an M1 class. */
export class MethodModel extends Model {
  name = '';
  parameters: ParameterModel[] = [];
  returnType = '';
  body: string[] = [];
  isStatic = false;
  isGetter = false;

  constructor() {
    super();
  }
}
