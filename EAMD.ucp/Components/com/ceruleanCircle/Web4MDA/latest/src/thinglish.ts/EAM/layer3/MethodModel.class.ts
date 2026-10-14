import { ItemModel } from './ItemModel.class.js';
import { ParameterModel } from './ParameterModel.class.js';

export class MethodModel extends ItemModel {
  parameters: ParameterModel[] = [];
  returnType: string = '';
  body: string[] = [];
  visibility: 'public' | 'protected' | 'private' = 'public';
  isStatic: boolean = false;
  isOverride: boolean = false;
  isAbstract: boolean = false;
  isAsync: boolean = false;
  isGetter: boolean = false;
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
