import { Model } from './Model.class.js';
import { PackageModel } from './PackageModel.class.js';
import { UcpComponent } from './UcpComponent.class.js';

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
