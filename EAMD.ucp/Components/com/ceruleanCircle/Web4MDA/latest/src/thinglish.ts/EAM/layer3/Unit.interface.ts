import { Interface } from '../layer2/Interface.class.js';
import type { RelationshipModel } from './RelationshipModel.class.js';

export abstract class Unit extends Interface {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  abstract get uuid(): string;

  abstract get references(): readonly Readonly<RelationshipModel>[];
}
