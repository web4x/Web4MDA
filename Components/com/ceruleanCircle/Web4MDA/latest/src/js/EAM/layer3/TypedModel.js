import { Model } from './Model.js';

export class TypedModel extends Model {
  uuid = crypto.randomUUID();
  references = [];
  name = '';
  constructor() {
    super();
  }
}
