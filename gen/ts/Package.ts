import { Model } from './Model.js';
import { PackageModel } from './PackageModel.js';
import { UcpComponent } from './UcpComponent.js';

export class Package extends UcpComponent {
  constructor() {
    super();
  }

  get components(): UcpComponent[] {
    return this.children.filter((c) => c instanceof UcpComponent);
  }

  protected override defaultModel(): Model {
    return new PackageModel();
  }
}
