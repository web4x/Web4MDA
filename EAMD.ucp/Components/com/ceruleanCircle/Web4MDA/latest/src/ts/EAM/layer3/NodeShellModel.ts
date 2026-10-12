import { ItemModel } from './ItemModel.js';

/** The model of a NodeShell: its identity (uuid, name) and how it is shown — a NodeShell is a unit, so it HAS one. */
export class NodeShellModel extends ItemModel {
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
