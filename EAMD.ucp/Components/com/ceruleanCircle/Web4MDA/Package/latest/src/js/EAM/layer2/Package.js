import { Namespace } from '../../../../../../Namespace/latest/src/js/EAM/layer2/Namespace.js';
import { PackageModel } from '../layer3/PackageModel.js';
import { UcpComponent } from '../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';

export class Package extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Package';
  }

  static get typeArguments() {
    return { UcpComponent: [PackageModel] };
  }

  add(child) {
    if (!(child instanceof UcpComponent)) throw new Error(`${this.name}: a Package holds UcpComponents only — ${String(child)} is not one`);
    return super.add(child);
  }

  get components() {
    return this.children.filter((c) => c instanceof UcpComponent).filter((c) => !(c instanceof Namespace));
  }
}

Package.start();
