import { TaggedComponentModel } from '../../../../../../latest/src/thinglish.js/EAM/layer3/TaggedComponentModel.class.js';

export class SecureTransportModel extends TaggedComponentModel {
  tag = 20;
  port = 0;
  tlsRequired = true;
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Ior.SecureTransport';
  }
}
