import { Tree } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/Tree.interface.js';

export abstract class File extends Tree {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'Web4MDA';
  }

  static override get component(): string {
    return 'Web4MDA.DefaultFile';
  }

  abstract get path(): string;
}
