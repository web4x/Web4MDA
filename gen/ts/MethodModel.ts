import { ItemModel } from './ItemModel.js';
import { ParameterModel } from './ParameterModel.js';

export class MethodModel extends ItemModel {
  parameters: ParameterModel[] = [];
  returnType = '';
  body: string[] = [];
  visibility: 'public' | 'protected' | 'private' = 'public';
  isStatic = false;
  isOverride = false;
  isAsync = false;
  isGetter = false;
  constructor() {
    super();
  }
}
