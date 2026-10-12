import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

/**
 * The model of a RadicalOopGate (spec/eamd-ucp.md D1 follow-up): every UcpComponent has a model (radical-oop §3), so a real
 * RadicalOopGate instance can carry its own name — which lets its layout folder be the component itself, not a stand-in.
 */
export class RadicalOopGateModel extends ItemModel {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.RadicalOopGate';
  }
}
