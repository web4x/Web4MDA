import { Model } from './Model.class.js';

export class ModelUnit extends Model {
  uuid = crypto.randomUUID();
  references = [];
  name = '';
  constructor() {
    super();
  }
}
