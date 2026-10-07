import { Interface } from '../layer2/Interface.js';

export class Displayable extends Interface {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }
}
