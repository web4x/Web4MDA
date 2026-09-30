import { PackageModel } from './PackageModel.js';
import { UcpComponent } from './UcpComponent.js';

/**
 * Package — the P of UCP (Tron): "a package is a folder" — a component (hence a Folder) composed of COMPONENTS: it
 * REDEFINES the component's `children: UcpUnit[]` as components (sound: every component is a UcpUnit).
 * Its name is the package path (later: `com.google.EAM.layer2`).
 */
export class Package extends UcpComponent<PackageModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [PackageModel] };
  }

  /** A package holds COMPONENTS only: anything else would be held and then HIDDEN by the narrowed children — refused (spec/ucp.md T6). */
  override add(child: UcpComponent): this {
    if (!(child instanceof UcpComponent)) throw new Error(`${this.name}: a Package holds UcpComponents only — ${String(child)} is not one`);
    return super.add(child);
  }

  override get children(): UcpComponent[] {
    return this.heldUnits.filter((c) => c instanceof UcpComponent);
  }
}

Package.start();
