import { ItemModel } from './ItemModel.js';

/** The model of a SpecIteration (every unit has a model, radical-oop §3). */
export class SpecIterationModel extends ItemModel {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }
}
