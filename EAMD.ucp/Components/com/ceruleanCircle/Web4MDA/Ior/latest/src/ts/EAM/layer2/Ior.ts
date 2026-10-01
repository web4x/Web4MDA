import { IorModel } from '../layer3/IorModel.js';
import { SpecIteration } from '../../../../../../latest/src/ts/EAM/layer2/SpecIteration.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * Ior — an Interoperable Object Reference as a CLASS, never a bare string (spec/scenario.md §3): `toString()` derives
 * `ior:component://<host>:<port>/<ns>.<Name>.<version>` or `ior:instance://<host>:<port>/<uuid>`; `parse` is a stub (S3).
 */
export class Ior extends UcpComponent<IorModel> {
  constructor() {
    super();
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [IorModel] };
  }

  override toString(): string {
    const m = this.model;
    if (m.scheme === 'instance') return `ior:instance://${m.host ?? ''}:${m.port ?? 0}/${m.uuid ?? ''}`;
    return `ior:component://${m.host ?? ''}:${m.port ?? 0}/${[m.namespace ?? '', m.name ?? '', m.version ?? ''].filter((part) => part !== '').join('.')}`;
  }

  static parse(text: string): Ior {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('Ior.parse');
  }
}

Ior.start();
