import { Interface } from '../layer2/Interface.js';

export class Authority extends Interface {
  constructor() {
    super();
  }

  static get namespace() {
    return 'Web4MDA';
  }
}
