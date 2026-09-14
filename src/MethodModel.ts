import { TypedModel } from './TypedModel.js';
import { ParameterModel } from './ParameterModel.js';

/** The model of one method of an M1 class. */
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
