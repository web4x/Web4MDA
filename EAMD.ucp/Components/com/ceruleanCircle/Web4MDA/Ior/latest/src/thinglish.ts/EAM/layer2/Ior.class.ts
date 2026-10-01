import { IorModel } from '../layer3/IorModel.class.js';
import { SpecIteration } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/SpecIteration.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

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
