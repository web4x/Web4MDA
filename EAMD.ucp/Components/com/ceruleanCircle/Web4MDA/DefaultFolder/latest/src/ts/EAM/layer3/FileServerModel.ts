import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

/**
 * The model of a FileServer: the port it listens on (0 = any free port, chosen by the OS). The HOST is not data —
 * it is 127.0.0.1, always — and neither is the root: the jail is the package root (spec/component-model.md rule 3).
 */
export class FileServerModel extends ItemModel {
  port: number = 0;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.DefaultFolder';
  }
}
