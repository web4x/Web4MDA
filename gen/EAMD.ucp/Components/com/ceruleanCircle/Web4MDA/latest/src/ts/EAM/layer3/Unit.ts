import { Interface } from '../layer2/Interface.js';
import type { RelationshipModel } from './RelationshipModel.js';

export abstract class Unit extends Interface {
  constructor() {
    super();
  }

  abstract get uuid(): string;

  abstract get references(): readonly Readonly<RelationshipModel>[];
}
