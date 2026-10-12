import { Interface } from '../layer2/Interface.class.js';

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

  get parent() {
    throw new Error('Tree.parent: interface member');
  }

  get children() {
    throw new Error('Tree.children: interface member');
  }
}
