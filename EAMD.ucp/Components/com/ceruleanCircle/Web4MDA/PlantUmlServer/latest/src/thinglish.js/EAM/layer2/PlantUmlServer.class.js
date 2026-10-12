import { PlantUmlServerModel } from '../layer3/PlantUmlServerModel.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.js/EAM/layer2/UcpComponent.class.js';

export class PlantUmlServer extends UcpComponent {
  alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.PlantUmlServer';
  }

  static get typeArguments() {
    return { UcpComponent: [PlantUmlServerModel] };
  }

  get url() {
    return this.model.url ?? '';
  }

  async encode(source) {
    const bytes = await this.deflate(new TextEncoder().encode(source));
    let out = '';
    for (let i = 0; i < bytes.length; i += 3) {
      const b1 = bytes[i] ?? 0;
      const b2 = bytes[i + 1] ?? 0;
      const b3 = bytes[i + 2] ?? 0;
      out += this.char(b1 >> 2) + this.char(((b1 & 0x3) << 4) | (b2 >> 4)) + this.char(((b2 & 0xf) << 2) | (b3 >> 6)) + this.char(b3 & 0x3f);
    }
    return out;
  }

  async svgUrl(source) {
    return `${this.url}/svg/${await this.encode(source)}`;
  }

  async isReachable() {
    try {
      const res = await fetch(await this.svgUrl('@startuml\nclass Probe\n@enduml'));
      return res.ok;
    } catch {
      return false;
    }
  }

  async svg(source) {
    const res = await fetch(await this.svgUrl(source));
    if (!res.ok) throw new Error(`PlantUML server ${this.url} answered ${res.status}`);
    return res.text();
  }

  async deflate(bytes) {
    const compressed = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(compressed).arrayBuffer());
  }

  char(n) {
    return this.alphabet.charAt(n & 0x3f);
  }
}

PlantUmlServer.start();
