import { Container } from './Container.js';
import { Model } from './Model.js';
import { Unit } from './Unit.js';

/**
 * Component — the contract of a thing that has a model (radical-oop §3) and is a UNIT CONTAINER (Tron, spec/ucp.md):
 * it is born empty, receives its model through `init()`, which returns the component itself, says whether that
 * has happened, and holds units as `children` — never components; a container of components is a Package.
 * A Thinglish interface: an abstract class extending Container<Unit>. UcpComponent implements it.
 */
export abstract class Component extends Container<Unit> {
  constructor() {
    super();
  }

  static get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { Container: [Unit] };
  }

  abstract init(model: Model): this;

  abstract get isInitialized(): boolean;
}
