import { SecureTransportModel } from '../layer3/SecureTransportModel.class.js';
import { TaggedComponent } from '../../../../../../latest/src/thinglish.js/EAM/layer2/TaggedComponent.class.js';

export class SecureTransport extends TaggedComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.Ior.SecureTransport';
  }

  static get typeArguments() {
    return { TaggedComponent: [SecureTransportModel] };
  }

  get port() {
    return this.model.port ?? 0;
  }

  get isTlsRequired() {
    return this.model.tlsRequired ?? true;
  }

  get json() {
    return { tag: this.tag, port: this.port, tlsRequired: this.isTlsRequired };
  }
}

SecureTransport.start();
