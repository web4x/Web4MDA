import { Model } from './Model.class.js';
import { PackageModel } from './PackageModel.class.js';
import { UcpComponent } from './UcpComponent.class.js';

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
