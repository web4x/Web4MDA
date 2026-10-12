import { NpmDependencyModel } from '../layer3/NpmDependencyModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export class NpmDependency extends UcpComponent<NpmDependencyModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.NpmDependency';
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
