import { Interface } from '../layer2/Interface.class.js';

export class Unit extends Interface {
  constructor() {
    super();
  }

  get uuid() {
    throw new Error('Unit.uuid: interface member');
  }

  get references() {
    throw new Error('Unit.references: interface member');
  }
}
