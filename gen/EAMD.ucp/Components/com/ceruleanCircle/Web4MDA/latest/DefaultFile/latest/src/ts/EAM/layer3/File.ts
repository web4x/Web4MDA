import { Tree } from '../../../../../../src/ts/EAM/layer3/Tree.js';

export abstract class File extends Tree {
  constructor() {
    super();
  }

  abstract get path(): string;
}
