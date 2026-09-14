import { Model } from '../Model.js';

/** The model of one attribute of an M1 class. */
export class AttributeModel extends Model {
  name = '';
  type = '';
  visibility: 'public' | 'private' = 'public';
  initializer = '';

  constructor() {
    super();
  }
}
