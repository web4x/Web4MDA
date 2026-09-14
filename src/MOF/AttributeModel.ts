import { TypedModel } from '../TypedModel.js';

/** The model of one attribute of an M1 class. */
export class AttributeModel extends TypedModel {
  type = '';
  visibility: 'public' | 'private' = 'public';
  initializer = '';
  isOverride = false;

  constructor() {
    super();
  }
}
