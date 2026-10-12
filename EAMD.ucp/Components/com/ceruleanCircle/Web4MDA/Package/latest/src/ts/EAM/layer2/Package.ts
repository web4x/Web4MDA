import { Namespace } from '../../../../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { PackageModel } from '../layer3/PackageModel.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * Package — the P of UCP (Tron): "a package is a folder" — a component (hence a Folder) composed of COMPONENTS.
 * Its `children` are EVERYTHING it holds — its Versions and, beside them, its sub-components (Tron 2026-09-30,
 * eamd-ucp.md rule 4) — never a filtered view (ucp.md T6); the narrowed set is the NAMED view `components`.
 * Its name is the package path (later: `com.google.EAM.layer2`).
 */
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

  /** A package holds its Versions and its sub-components — folders, all UcpComponents; a leaf unit is REFUSED (tsc + throw, ucp.md T6). */
  override add(child: UcpComponent): this {
    if (!(child instanceof UcpComponent)) throw new Error(`${this.name}: a Package holds UcpComponents only — ${String(child)} is not one`);
    return super.add(child);
  }

  /** Its sub-components — the NAMED derived view (ucp.md T6): what it holds, less its Versions and Namespace folders. */
  get components(): UcpComponent[] {
    return this.children.filter((c) => c instanceof UcpComponent).filter((c) => !(c instanceof Namespace));
  }
}

Package.start();
