import { TypedModel } from './TypedModel.js';

export class AttributeModel extends TypedModel {
  type = '';
  visibility: 'public' | 'private' = 'public';
  initializer = '';
  isOverride = false;
  constructor() {
    super();
  }
}
