import { ItemModel } from './ItemModel.js';
import { ParameterModel } from './ParameterModel.js';

export class MethodModel extends ItemModel {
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
