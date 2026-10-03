import { Model } from './Model.js';

export class ModelUnit extends Model {
  uuid = crypto.randomUUID();
  references = [];
  name = '';
  constructor() {
    super();
  }
}
