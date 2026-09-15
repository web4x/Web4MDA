import { Interface } from './Interface.js';
import { Model } from './Model.js';

/**
 * Component — the contract of a thing that has a model (radical-oop §3): it is born empty, receives its
 * model through `init()`, which returns the component itself, and says whether that has happened.
 * A Thinglish interface: an abstract class extending Interface. UcpComponent implements it.
 */
export abstract class Component extends Interface {
  constructor() {
    super();
  }

  abstract init(model: Model): this;

  abstract get isInitialized(): boolean;
}
