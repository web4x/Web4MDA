import { Container } from './Container.interface.js';
import { Model } from './Model.class.js';
import { PackageModel } from './PackageModel.class.js';
import { UcpComponent } from './UcpComponent.class.js';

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
