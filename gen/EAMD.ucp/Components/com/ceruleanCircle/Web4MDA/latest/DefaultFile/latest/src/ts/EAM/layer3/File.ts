import { Unit } from '../../../../../../src/ts/EAM/layer3/Unit.js';

export abstract class File extends Unit {
  constructor() {
    super();
  }

  abstract get path(): string;
}
