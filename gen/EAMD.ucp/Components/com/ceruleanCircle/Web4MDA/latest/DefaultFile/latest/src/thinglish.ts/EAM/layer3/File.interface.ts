import { Unit } from '../../../../../../src/thinglish.ts/EAM/layer3/Unit.interface.js';

export abstract class File extends Unit {
  constructor() {
    super();
  }

  abstract get path(): string;
}
