import { Interface } from './Interface.js';

/**
 * Unit — the U of UCP (Tron): classes, model classes, files — everything is a unit, and a unit ENFORCES its uuid.
 * A Thinglish interface: an abstract class extending Interface. Model extends it, so every model is a unit.
 */
export abstract class Unit extends Interface {
  constructor() {
    super();
  }

  abstract get uuid(): string;
}
