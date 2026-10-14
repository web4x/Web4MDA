import { Namespace } from '../../../../../../../Namespace/latest/src/thinglish.ts/EAM/layer2/Namespace.class.js';
import { RepositoryIdModel } from '../layer3/RepositoryIdModel.class.js';
import { UcpComponent } from '../../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';
import { Version } from '../../../../../../../Version/latest/src/thinglish.ts/EAM/layer2/Version.class.js';

export class RepositoryId extends UcpComponent<RepositoryIdModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior.RepositoryId';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [RepositoryIdModel] };
  }

  get namespace(): Namespace | null {
    return this.model.namespace ?? null;
  }

  get version(): Version | null {
    return this.model.version ?? null;
  }

  override toString(): string {
    const m = this.model;
    return [m.namespace?.namespace ?? '', m.name ?? '', m.version?.name ?? ''].filter((part) => part !== '').join('.');
  }
}

RepositoryId.start();
