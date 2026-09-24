import { Container } from './Container.js';
import { Interface } from './Interface.js';
import { PackageModel } from './PackageModel.js';
import { UcpComponent } from './UcpComponent.js';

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
