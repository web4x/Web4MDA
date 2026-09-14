import { TypedModel } from './TypedModel.js';
import { ParameterModel } from './ParameterModel.js';

export class MethodModel extends TypedModel {
  parameters: ParameterModel[] = [];
  returnType = '';
  body: string[] = [];
  visibility: 'public' | 'private' = 'public';
  isStatic = false;
  isAsync = false;
  isGetter = false;
  constructor() {
    super();
  }
}
