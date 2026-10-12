import { SecureTransportModel } from '../layer3/SecureTransportModel.class.js';
import { TaggedComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/TaggedComponent.class.js';

export class SecureTransport extends TaggedComponent<SecureTransportModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.Ior.SecureTransport';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { TaggedComponent: [SecureTransportModel] };
  }

  get port(): number {
    return this.model.port ?? 0;
  }

  get isTlsRequired(): boolean {
    return this.model.tlsRequired ?? true;
  }

  override get json(): Record<string, unknown> {
    return { tag: this.tag, port: this.port, tlsRequired: this.isTlsRequired };
  }
}

SecureTransport.start();
