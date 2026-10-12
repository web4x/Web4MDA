import { Interface } from '../layer2/Interface.class.js';

export class Unit extends Interface {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  get uuid() {
    throw new Error('Unit.uuid: interface member');
  }

  get references() {
    throw new Error('Unit.references: interface member');
  }
}
