import { Interface } from './Interface.js';

export abstract class Unit extends Interface {
  constructor() {
    super();
  }

  abstract get uuid(): string;
}
