import { Model } from './Model.class.js';

export class ModelUnit extends Model {
  uuid = crypto.randomUUID();
  references = [];
  name = '';
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get partEnds() {
    return { references: 'RelationshipModel' };
  }
}
