import { Model } from './Model.js';

export abstract class TypedModel extends Model {
  uuid: string = crypto.randomUUID();
  name = '';
  constructor() {
    super();
  }
}
