import { Unit } from '../../../../../../src/thinglish.js/EAM/layer3/Unit.interface.js';

export class File extends Unit {
  constructor() {
    super();
  }

  get path() {
    throw new Error('File.path: interface member');
  }
}
