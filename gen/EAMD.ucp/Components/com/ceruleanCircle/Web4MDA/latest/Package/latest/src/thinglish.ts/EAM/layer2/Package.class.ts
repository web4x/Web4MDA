import { Container } from '../../../../../../src/thinglish.ts/EAM/layer3/Container.interface.js';
import { Interface } from '../../../../../../src/thinglish.ts/EAM/layer2/Interface.class.js';
import { PackageModel } from '../layer3/PackageModel.class.js';
import { UcpComponent } from '../../../../../../src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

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
