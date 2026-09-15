import { Model } from './Model.class.js';

export class TypedModel extends Model {
  uuid = crypto.randomUUID();
  name = '';
  constructor() {
    super();
  }
}
