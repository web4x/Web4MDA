import { Container } from './Container.js';
import { Interface } from './Interface.js';
import { Model } from './Model.js';
import { PackageModel } from './PackageModel.js';
import { UcpComponent } from './UcpComponent.js';

/**
 * Package — the P of UCP (Tron): "a package is a folder" — a component (hence a Folder) composed of COMPONENTS: it
 * REDEFINES the folder's `children: File[]` as components (sound: every component is a Folder, hence a File).
 * Its name is the package path (later: `com.google.EAM.layer2`).
 */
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
