import { Container } from '../../../../../../src/ts/EAM/layer3/Container.js';
import { Interface } from '../../../../../../src/ts/EAM/layer2/Interface.js';
import { PackageModel } from '../layer3/PackageModel.js';
import { UcpComponent } from '../../../../../../src/ts/EAM/layer2/UcpComponent.js';

export class Package extends UcpComponent<PackageModel> implements Container<UcpComponent> {
  override children: UcpComponent[] = [];
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [Container];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [PackageModel], Container: [UcpComponent] };
  }
}

Package.start();
