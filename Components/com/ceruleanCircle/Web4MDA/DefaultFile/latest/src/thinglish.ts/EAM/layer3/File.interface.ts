import { Tree } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/Tree.interface.js';

export abstract class File extends Tree {
  constructor() {
    super();
  }

  abstract get path(): string;
}
