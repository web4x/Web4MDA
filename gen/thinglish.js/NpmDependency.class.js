import { NpmDependencyModel } from './NpmDependencyModel.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export class NpmDependency extends UcpComponent {
  constructor() {
    super();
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
