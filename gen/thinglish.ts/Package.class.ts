import { Container } from './Container.interface.js';
import { Interface } from './Interface.class.js';
import { Model } from './Model.class.js';
import { PackageModel } from './PackageModel.class.js';
import { UcpComponent } from './UcpComponent.class.js';

export class Package extends UcpComponent implements Container<UcpComponent> {
  override children: UcpComponent[] = [];
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [...new Set([...super.implements, Container])];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { ...super.typeArguments, Container: [UcpComponent] };
  }

  protected override defaultModel(): Model {
    return new PackageModel();
  }
}
