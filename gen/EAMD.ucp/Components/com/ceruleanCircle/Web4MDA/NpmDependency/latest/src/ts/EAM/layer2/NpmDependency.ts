import { NpmDependencyModel } from '../layer3/NpmDependencyModel.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

export class NpmDependency extends UcpComponent<NpmDependencyModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [NpmDependencyModel] };
  }

  get range(): string {
    return this.model.range ?? '';
  }

  get isDev(): boolean {
    return this.model.isDev === true;
  }
}

NpmDependency.start();
