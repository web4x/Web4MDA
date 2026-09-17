import { Container } from './Container.js';
import { Interface } from './Interface.js';
import { Model } from './Model.js';
import { PackageModel } from './PackageModel.js';
import { UcpComponent } from './UcpComponent.js';

/**
 * Package — the P of UCP (Tron): a component composed of COMPONENTS — the component container. A UcpComponent
 * (parent, model, Displayable) that ADDS the Container capability: `children` are components (a component IS a unit).
 * Its name is the package path (later: `com.google.EAM.layer2`).
 */
export class Package extends UcpComponent implements Container<UcpComponent> {
  children: UcpComponent[] = [];

  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [...super.implements, Container];
  }

  static get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { Container: [UcpComponent] };
  }

  protected override defaultModel(): Model {
    return new PackageModel();
  }
}
