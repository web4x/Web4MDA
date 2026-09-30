import { Interface } from '../layer2/Interface.js';

/**
 * Displayable — what a thing needs to be shown (Tron): its name and how to present it.
 * A Thinglish interface: an abstract class extending Interface. Implemented by every class with a model, through UcpComponent.
 */
export abstract class Displayable extends Interface {
  constructor() {
    super();
  }

  abstract get name(): string;

  abstract get displayName(): string;

  abstract get icon(): string;

  abstract get badge(): string;

  abstract get description(): string;
}
