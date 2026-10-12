import { Namespace } from '../../../../../../Namespace/latest/src/thinglish.ts/EAM/layer2/Namespace.class.js';
import { PackageModel } from '../layer3/PackageModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

export class Package extends UcpComponent<PackageModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Package';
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
