import { ItemModel } from '../../../../../../../latest/src/thinglish.ts/EAM/layer3/ItemModel.class.js';
import { RepositoryId } from '../../../../../../RepositoryId/latest/src/thinglish.ts/EAM/layer2/RepositoryId.class.js';

export class ObjectKeyModel extends ItemModel {
  instanceUuid = '';
  repositoryId: RepositoryId | undefined = undefined;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior.ObjectKey';
  }

  static get referenceEnds(): Record<string, (abstract new () => { init(json?: unknown): unknown }) | string> {
    return { repositoryId: RepositoryId };
  }
}
