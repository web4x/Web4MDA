import { ObjectKeyModel } from '../layer3/ObjectKeyModel.js';
import { RepositoryId } from '../../../../../../RepositoryId/latest/src/js/EAM/layer2/RepositoryId.js';
import { UcpComponent } from '../../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';

export class ObjectKey extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Ior.ObjectKey';
  }

  static get typeArguments() {
    return { UcpComponent: [ObjectKeyModel] };
  }

  get repositoryId() {
    return this.model.repositoryId ?? null;
  }

  get isInstance() {
    return (this.model.instanceUuid ?? '') !== '';
  }

  toString() {
    return this.isInstance ? (this.model.instanceUuid ?? '') : (this.model.repositoryId?.toString() ?? '');
  }
}

ObjectKey.start();
