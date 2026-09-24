import { NpmDependencyModel } from './NpmDependencyModel.js';
import { UcpComponent } from './UcpComponent.js';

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
