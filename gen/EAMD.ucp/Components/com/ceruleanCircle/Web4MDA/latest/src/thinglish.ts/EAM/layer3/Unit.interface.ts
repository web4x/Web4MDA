import { Interface } from '../layer2/Interface.class.js';
import type { RelationshipModel } from './RelationshipModel.class.js';

export abstract class Unit extends Interface {
  constructor() {
    super();
  }

  abstract get uuid(): string;

  abstract get references(): readonly Readonly<RelationshipModel>[];
}
