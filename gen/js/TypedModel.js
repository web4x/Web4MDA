import { Model } from './Model.js';

export class TypedModel extends Model {
  uuid = crypto.randomUUID();
  name = '';
  constructor() {
    super();
  }
}
