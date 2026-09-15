import { Model } from './Model.js';
import { PackageModel } from './PackageModel.js';
import { UcpComponent } from './UcpComponent.js';

/**
 * Package — the P of UCP (Tron): a component composed of COMPONENTS. Its children in the tree are components;
 * `components` is that view of them. Its name is the package path (later: `com.google.EAM.layer2`).
 */
export class Package extends UcpComponent {
  constructor() {
    super();
  }

  /** The components this package is composed of: its children that are components. */
  get components(): UcpComponent[] {
    return this.children.filter((c) => c instanceof UcpComponent);
  }

  protected override defaultModel(): Model {
    return new PackageModel();
  }
}
