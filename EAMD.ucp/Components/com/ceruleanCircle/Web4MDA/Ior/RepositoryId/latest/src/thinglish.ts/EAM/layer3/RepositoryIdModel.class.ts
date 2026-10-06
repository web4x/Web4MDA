import { ItemModel } from '../../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';
import { Namespace } from '../../../../../../../Namespace/latest/src/thinglish.ts/EAM/layer2/Namespace.class.js';
import { Version } from '../../../../../../../Version/latest/src/thinglish.ts/EAM/layer2/Version.class.js';

export class RepositoryIdModel extends ItemModel {
  namespace: Namespace | undefined = undefined;
  version: Version | undefined = undefined;
  constructor() {
    super();
  }

  static override get references(): Record<string, (new () => { init(json?: unknown): unknown }) | string> {
    return { namespace: Namespace, version: Version };
  }
}
