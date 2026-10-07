import { Tree } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/Tree.interface.js';

export abstract class File extends Tree {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'Web4MDA';
  }

  abstract get path(): string;
}
