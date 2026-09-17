import { Unit } from './Unit.interface.js';

export abstract class File extends Unit {
  constructor() {
    super();
  }

  abstract get path(): string;
}
