import { Model } from '../../../../../../../latest/src/ts/EAM/layer3/Model.js';
import { UcpComponent } from '../../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * M3 — the common shape of every meta-metaclass (M3Class, M3Attribute, …). M3 knows NOTHING of M2 (Tron: "M3 MUST
 * NOT have any dependencies to M2"). It is no factory (spec/mof-self.md AC1): an M2 class is constructed like every
 * other class, `new M2X().init(model?)` — the parameterless constructor + init of radical-oop §3 is the ONE way.
 */
export abstract class M3Element<M extends Model = Model> extends UcpComponent<M> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.MOF.M3';
  }

  static override get typeParameters(): string[] {
    return ['M'];
  }
}

M3Element.start();
