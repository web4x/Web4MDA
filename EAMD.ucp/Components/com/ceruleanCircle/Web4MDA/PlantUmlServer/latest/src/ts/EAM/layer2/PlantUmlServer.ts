import { PlantUmlServerModel } from '../layer3/PlantUmlServerModel.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * PlantUmlServer — renders PlantUML source to SVG through a plantuml-server (docker `plantuml/plantuml-server`).
 * Owns the PlantUML text encoding (raw deflate + PlantUML's own base64 alphabet) and the HTTP call.
 * Environment-agnostic (TextEncoder, CompressionStream, fetch): the same class runs in Node 22 and in a browser.
 */
export class PlantUmlServer extends UcpComponent<PlantUmlServerModel> {
  private alphabet: string = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.PlantUmlServer';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [PlantUmlServerModel] };
  }

  get url(): string {
    return this.model.url ?? '';
  }

  /** PlantUML's URL encoding of a diagram source. */
  async encode(source: string): Promise<string> {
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

  async svgUrl(source: string): Promise<string> {
    return `${this.url}/svg/${await this.encode(source)}`;
  }

  /** Is the server there? (a probe, so a caller can decide before rendering many diagrams) */
  async isReachable(): Promise<boolean> {
    try {
      const res = await fetch(await this.svgUrl('@startuml\nclass Probe\n@enduml'));
      return res.ok;
    } catch {
      return false;
    }
  }

  async svg(source: string): Promise<string> {
    const res = await fetch(await this.svgUrl(source));
    if (!res.ok) throw new Error(`PlantUML server ${this.url} answered ${res.status}`);
    return res.text();
  }

  private async deflate(bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
    const compressed = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(compressed).arrayBuffer());
  }

  private char(n: number): string {
    return this.alphabet.charAt(n & 0x3f);
  }
}

PlantUmlServer.start();
