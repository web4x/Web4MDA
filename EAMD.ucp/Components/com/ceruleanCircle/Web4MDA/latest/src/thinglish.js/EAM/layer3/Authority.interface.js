import { Interface } from '../layer2/Interface.class.js';

export class Authority extends Interface {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  get profile() {
    throw new Error('Authority.profile: interface member');
  }
}
