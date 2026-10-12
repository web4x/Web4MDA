import { TaggedComponentModel } from '../../../../../../latest/src/ts/EAM/layer3/TaggedComponentModel.js';

export class SecureTransportModel extends TaggedComponentModel {
  override tag = 20;
  port = 0;
  tlsRequired = true;
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior.SecureTransport';
  }
}
