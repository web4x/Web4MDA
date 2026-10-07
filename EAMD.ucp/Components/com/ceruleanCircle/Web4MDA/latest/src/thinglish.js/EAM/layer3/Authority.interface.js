import { Interface } from '../layer2/Interface.class.js';

export class Authority extends Interface {
  constructor() {
    super();
  }

  get profile() {
    throw new Error('Authority.profile: interface member');
  }
}
