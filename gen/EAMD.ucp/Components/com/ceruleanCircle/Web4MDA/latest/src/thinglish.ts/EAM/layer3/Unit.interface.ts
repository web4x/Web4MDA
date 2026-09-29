import { Interface } from '../layer2/Interface.class.js';

export abstract class Unit extends Interface {
  constructor() {
    super();
  }

  abstract get uuid(): string;
}
