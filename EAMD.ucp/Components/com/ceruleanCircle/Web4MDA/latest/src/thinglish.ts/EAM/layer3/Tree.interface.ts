import { Interface } from '../layer2/Interface.class.js';

export abstract class Tree<C extends Tree<any> = Tree<any>> extends Interface {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get typeParameters(): string[] {
    return ['C'];
  }

  abstract get parent(): Tree | undefined;

  abstract get children(): readonly C[];
}
