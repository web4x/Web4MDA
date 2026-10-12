import { NpmDependencyModel } from '../layer3/NpmDependencyModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class NpmDependency extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.NpmDependency';
  }

  static get typeArguments() {
    return { UcpComponent: [NpmDependencyModel] };
  }

  get range() {
    return this.model.range ?? '';
  }

  get isDev() {
    return this.model.isDev === true;
  }
}

NpmDependency.start();
