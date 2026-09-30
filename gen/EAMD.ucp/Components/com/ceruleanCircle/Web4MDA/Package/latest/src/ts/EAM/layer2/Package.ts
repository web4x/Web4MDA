import { Namespace } from '../../../../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { PackageModel } from '../layer3/PackageModel.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

export class Package extends UcpComponent<PackageModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [PackageModel] };
  }

  override add(child: UcpComponent): this {
    if (!(child instanceof UcpComponent)) throw new Error(`${this.name}: a Package holds UcpComponents only — ${String(child)} is not one`);
    return super.add(child);
  }

  get components(): UcpComponent[] {
    return this.children.filter((c) => c instanceof UcpComponent).filter((c) => !(c instanceof Namespace));
  }
}

Package.start();
