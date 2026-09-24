import { NpmDependencyModel } from './NpmDependencyModel.js';
import { UcpComponent } from './UcpComponent.js';

/**
 * NpmDependency — ONE npm unit of a package (spec/bootstrap.md rule 5: "dependencies are units", never hand-edited
 * strings): a component with a uuid of its own, so a dependency can be reasoned about, moved and stored like every
 * other unit. `name` is the registry name, `range` the semver range.
 */
export class NpmDependency extends UcpComponent<NpmDependencyModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [NpmDependencyModel] };
  }

  /** The semver range this dependency is pinned to. */
  get range(): string {
    return this.model.range ?? '';
  }

  /** Is this a development-only unit? */
  get isDev(): boolean {
    return this.model.isDev === true;
  }
}

NpmDependency.start();
