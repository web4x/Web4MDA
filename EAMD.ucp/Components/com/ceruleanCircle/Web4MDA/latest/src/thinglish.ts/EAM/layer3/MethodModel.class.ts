import { ItemModel } from './ItemModel.class.js';
import { ParameterModel } from './ParameterModel.class.js';

export class MethodModel extends ItemModel {
  parameters: ParameterModel[] = [];
  returnType = '';
  body: string[] = [];
  visibility: 'public' | 'protected' | 'private' = 'public';
  isStatic = false;
  isOverride = false;
  isAbstract = false;
  isAsync = false;
  isGetter = false;
  typeParameters: string[] = [];
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get partEnds(): Record<string, string> {
    return { parameters: 'ParameterModel' };
  }
}
