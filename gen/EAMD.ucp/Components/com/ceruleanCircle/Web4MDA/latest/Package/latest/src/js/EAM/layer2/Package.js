import { PackageModel } from '../layer3/PackageModel.js';
import { UcpComponent } from '../../../../../../src/js/EAM/layer2/UcpComponent.js';

export class Package extends UcpComponent {
  constructor() {
    super();
  }

  static get typeArguments() {
    return { UcpComponent: [PackageModel] };
  }

  get children() {
    return this.heldUnits.filter((c) => c instanceof UcpComponent);
  }
}

Package.start();
