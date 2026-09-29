import { Model } from './Model.class.js';

export abstract class TypedModel extends Model {
  uuid: string = crypto.randomUUID();
  name = '';
  constructor() {
    super();
  }
}
