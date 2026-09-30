import { PackageModel } from '../layer3/PackageModel.js';
import { UcpComponent } from '../../../../../../src/ts/EAM/layer2/UcpComponent.js';

export class Package extends UcpComponent<PackageModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [PackageModel] };
  }

  override get children(): UcpComponent[] {
    return this.heldUnits.filter((c) => c instanceof UcpComponent);
  }
}

Package.start();
