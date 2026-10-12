import { Interface } from '../layer2/Interface.js';
import type { RelationshipModel } from './RelationshipModel.js';

/**
 * Unit — the U of UCP (Tron): classes, model classes, files — everything is a unit, and a unit ENFORCES its uuid.
 * A Thinglish interface: an abstract class extending Interface. Model extends it, so every model is a unit.
 */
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

  /**
   * The places this unit is referenced FROM (spec/ucp.md T5.4): relationships of kind `references`, TRACKED in the
   * unit's model. A read-only view — properties only: no store, no `ln` linking, no sync (T5.2/3/5 HELD).
   */
  abstract get references(): readonly Readonly<RelationshipModel>[];
}
