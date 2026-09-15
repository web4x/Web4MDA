import { Model } from './Model.js';
import { PackageModel } from './PackageModel.js';
import { UcpComponent } from './UcpComponent.js';

export class Package extends UcpComponent {
  constructor() {
    super();
  }

  get components() {
    return this.children.filter((c) => c instanceof UcpComponent);
  }

  defaultModel() {
    return new PackageModel();
  }
}
