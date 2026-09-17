import { Container } from './Container.js';
import { Interface } from './Interface.js';
import { Model } from './Model.js';
import { PackageModel } from './PackageModel.js';
import { UcpComponent } from './UcpComponent.js';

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
