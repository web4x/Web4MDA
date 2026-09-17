import { Unit } from './Unit.js';

export abstract class File extends Unit {
  constructor() {
    super();
  }

  abstract get path(): string;
}
