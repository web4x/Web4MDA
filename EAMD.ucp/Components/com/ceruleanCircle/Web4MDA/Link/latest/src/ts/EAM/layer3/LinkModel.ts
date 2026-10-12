import { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { Ior } from '../../../../../../Ior/latest/src/ts/EAM/layer2/Ior.js';
import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

export class LinkModel extends ItemModel {
  folder: DefaultFolder | undefined = undefined;
  ior: Ior | undefined = undefined;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Link';
  }

  static get referenceEnds(): Record<string, (abstract new () => { init(json?: unknown): unknown }) | string> {
    return { folder: DefaultFolder, ior: Ior };
  }
}
