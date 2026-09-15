import { Model } from '../../Model.js';
import { UcpComponent } from '../../UcpComponent.js';

/** What an M3 element can instantiate: anything with the radical-OOP §3 shape (parameterless ctor + init). */
export type Instantiable<T> = new () => T & { init(model?: Model): T };

/**
 * M3 — the common shape of every meta-metaclass (M3Class, M3Attribute, …): it owns GENERIC
 * construction of its instances. M3 knows NOTHING of M2 (Tron: "M3 MUST NOT have any dependencies
 * to M2 — M2 may use M3 to instantiate itself"); M2 classes ask their M3 element for themselves.
 */
export abstract class M3Element extends UcpComponent {
  constructor() {
    super();
  }

  /** Instantiates a class by its constructor: `new ctor().init(model?)` — never constructor arguments (spec §3). */
  instantiate<T>(ctor: Instantiable<T>, model?: Model): T {
    return model === undefined ? new ctor().init() : new ctor().init(model);
  }

  protected abstract override defaultModel(): Model;
}
