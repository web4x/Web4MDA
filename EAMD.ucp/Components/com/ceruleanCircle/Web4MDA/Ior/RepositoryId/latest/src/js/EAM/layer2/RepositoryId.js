import { Namespace } from '../../../../../../../Namespace/latest/src/js/EAM/layer2/Namespace.js';
import { RepositoryIdModel } from '../layer3/RepositoryIdModel.js';
import { UcpComponent } from '../../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';
import { Version } from '../../../../../../../Version/latest/src/js/EAM/layer2/Version.js';

export class RepositoryId extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Ior.RepositoryId';
  }

  static get typeArguments() {
    return { UcpComponent: [RepositoryIdModel] };
  }

  get namespace() {
    return this.model.namespace ?? null;
  }

  get version() {
    return this.model.version ?? null;
  }

  toString() {
    const m = this.model;
    return [m.namespace?.namespace ?? '', m.name ?? '', m.version?.name ?? ''].filter((part) => part !== '').join('.');
  }
}

RepositoryId.start();
