import { Interface } from './Interface.class.js';

export class Unit extends Interface {
  constructor() {
    super();
  }

  get uuid() {
    throw new Error('Unit.uuid: interface member');
  }
}
