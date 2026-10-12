import { ItemModel } from '../../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';
import { Namespace } from '../../../../../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { Version } from '../../../../../../../Version/latest/src/ts/EAM/layer2/Version.js';

export class RepositoryIdModel extends ItemModel {
  namespace: Namespace | undefined = undefined;
  version: Version | undefined = undefined;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior.RepositoryId';
  }

  static get referenceEnds(): Record<string, (abstract new () => { init(json?: unknown): unknown }) | string> {
    return { namespace: Namespace, version: Version };
  }
}
