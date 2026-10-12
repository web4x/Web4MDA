import { Interface } from '../layer2/Interface.class.js';

export class Displayable extends Interface {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  get name() {
    throw new Error('Displayable.name: interface member');
  }

  get displayName() {
    throw new Error('Displayable.displayName: interface member');
  }

  get icon() {
    throw new Error('Displayable.icon: interface member');
  }

  get badge() {
    throw new Error('Displayable.badge: interface member');
  }

  get description() {
    throw new Error('Displayable.description: interface member');
  }
}
