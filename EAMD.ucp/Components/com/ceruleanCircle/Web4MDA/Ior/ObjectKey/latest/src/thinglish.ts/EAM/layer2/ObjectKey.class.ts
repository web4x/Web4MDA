import { ObjectKeyModel } from '../layer3/ObjectKeyModel.class.js';
import { RepositoryId } from '../../../../../../RepositoryId/latest/src/thinglish.ts/EAM/layer2/RepositoryId.class.js';
import { UcpComponent } from '../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export class ObjectKey extends UcpComponent<ObjectKeyModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior.ObjectKey';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [ObjectKeyModel] };
  }

  get repositoryId(): RepositoryId | null {
    return this.model.repositoryId ?? null;
  }

  get isInstance(): boolean {
    return (this.model.instanceUuid ?? '') !== '';
  }

  override toString(): string {
    return this.isInstance ? (this.model.instanceUuid ?? '') : (this.model.repositoryId?.toString() ?? '');
  }
}

ObjectKey.start();
