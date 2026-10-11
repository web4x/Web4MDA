import { ItemModel } from './ItemModel.class.js';
import { ParameterModel } from './ParameterModel.class.js';

export class MethodModel extends ItemModel {
  parameters = [];
  returnType = '';
  body = [];
  visibility = 'public';
  isStatic = false;
  isOverride = false;
  isAbstract = false;
  isAsync = false;
  isGetter = false;
  typeParameters = [];
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }

  static get component() {
    return 'Web4MDA';
  }

  static get partEnds() {
    return { parameters: 'ParameterModel' };
  }
}
