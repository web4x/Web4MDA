import { Container } from './Container.js';
import { Model } from './Model.js';
import { PackageModel } from './PackageModel.js';
import { UcpComponent } from './UcpComponent.js';

/**
 * Package — the P of UCP (Tron): a component composed of COMPONENTS — the component container. It is a
 * Container through Component and binds it more narrowly (`typeArguments`): it redefines the component's
 * `children` (units) as components, which is sound because a component IS a unit.
 * Its name is the package path (later: `com.google.EAM.layer2`).
 */
export class Package extends UcpComponent {
  override children: UcpComponent[] = [];

  constructor() {
    super();
  }

  static get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { Container: [UcpComponent] };
  }

  protected override defaultModel(): Model {
    return new PackageModel();
  }
}
