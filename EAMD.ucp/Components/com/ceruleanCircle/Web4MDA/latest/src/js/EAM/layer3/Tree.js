import { Interface } from '../layer2/Interface.js';

export class Tree extends Interface {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get typeParameters() {
    return ['C'];
  }
}
