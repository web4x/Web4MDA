import { TypedModel } from './TypedModel.js';
import { ParameterModel } from './ParameterModel.js';

export class MethodModel extends TypedModel {
  parameters = [];
  returnType = '';
  body = [];
  visibility = 'public';
  isStatic = false;
  isAsync = false;
  isGetter = false;
  constructor() {
    super();
  }
}
