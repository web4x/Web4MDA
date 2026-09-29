import { Interface } from '../layer2/Interface.js';

export abstract class Unit extends Interface {
  constructor() {
    super();
  }

  abstract get uuid(): string;
}
