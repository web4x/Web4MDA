import { Interface } from '../layer2/Interface.class.js';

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
