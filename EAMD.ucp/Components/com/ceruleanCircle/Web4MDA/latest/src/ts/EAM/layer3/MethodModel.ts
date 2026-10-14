import { ItemModel } from './ItemModel.js';
import { ParameterModel } from './ParameterModel.js';

/** The model of one method of an M1 class. */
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

  /** S2 (spec/model-json.md storage rule C): this model's PART members → part class name, generated from M1Catalog.partEnds. */
  static override get partEnds(): Record<string, string> {
    return { parameters: 'ParameterModel' };
  }
}
