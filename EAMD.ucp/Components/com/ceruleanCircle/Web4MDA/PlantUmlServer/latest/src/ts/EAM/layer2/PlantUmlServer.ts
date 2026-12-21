import { NodeShell } from '../../../../../../latest/src/ts/EAM/layer2/NodeShell.js';
import { PlantUmlServerModel } from '../layer3/PlantUmlServerModel.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * PlantUmlServer — renders PlantUML source to SVG through a plantuml-server (docker `plantuml/plantuml-server`).
 * Owns the PlantUML text encoding (raw deflate + PlantUML's own base64 alphabet) and the HTTP call.
 * Environment-agnostic (TextEncoder, CompressionStream, fetch): the same class runs in Node 22 and in a browser.
 */
export class PlantUmlServer extends UcpComponent<PlantUmlServerModel> {
  private alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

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

  /** The local port a provisioned server is published at: the port of `url`. */
  get port(): string {
    const at = new URL(this.url);
    return at.port === '' ? (at.protocol === 'https:' ? '443' : '80') : at.port;
  }

  /**
   * Makes sure a PlantUML server answers at `url` BEFORE anything renders (spec/bootstrap.md AC24, Tron): (1) one already
   * answers -> it is used, never a duplicate; (2) docker works -> the named container is started, or run from the pinned
   * image, then awaited (bounded); (3) java works -> the pinned jar, cached in the scratch tree, is served locally;
   * (4) otherwise ONE named error naming the remedies. Answers HOW it is there, so a gate asserts the mechanism.
   */
  async ensure(): Promise<string> {
    if (await this.isReachable()) return 'present';
    const container = this.model.container ?? 'plantuml-server';
    if ((await this.command('docker', ['info'])) === 0) {
      if ((await this.command('docker', ['start', container])) !== 0) await this.command('docker', ['run', '-d', '--name', container, '-p', `${this.port}:8080`, this.model.image ?? '']);
      if (await this.reachableWithin()) return 'docker';
    }
    if ((await this.command('java', ['-version'])) === 0 && (await this.served())) return 'java';
    throw new Error(`PlantUmlServer.ensure: no PlantUML server answers at ${this.url} and none could be provisioned. Remedies: upgrade docker to >= 20.10.10 (an older engine's seccomp profile stops the server's JVM), or run the server yourself with seccomp=unconfined (docker run -d --name ${container} --security-opt seccomp=unconfined -p ${this.port}:8080 ${this.model.image ?? ''}), or point PLANTUML_SERVER at a running server, or install java (it serves the pinned ${this.model.jar ?? ''}).`);
  }

  /** Polls `url` until it answers or `wait` seconds pass: a bounded wait, never an endless one. */
  private async reachableWithin(): Promise<boolean> {
    const until = Date.now() + (this.model.wait ?? 60) * 1000;
    while (Date.now() < until) {
      if (await this.isReachable()) return true;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    return this.isReachable();
  }

  /** The java rung: the pinned jar, downloaded once into the scratch cache, served by PlantUML's own picoweb on `port`. */
  private async served(): Promise<boolean> {
    const fs = await import('node:fs');
    const child = await import('node:child_process');
    const dir = `${await new NodeShell().init().root()}/${this.model.cache ?? ''}`;
    const jar = `${dir}/${(this.model.jar ?? '').split('/').pop() ?? 'plantuml.jar'}`;
    if (!fs.existsSync(jar)) {
      const res = await fetch(this.model.jar ?? '');
      if (!res.ok) return false;
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(jar, new Uint8Array(await res.arrayBuffer()));
    }
    child.spawn('java', ['-jar', jar, `-picoweb:${this.port}`], { detached: true, stdio: 'ignore' }).unref();
    this.model.url = `${this.url}/plantuml`;
    if (globalThis.process !== undefined) globalThis.process.env['PLANTUML_SERVER'] = this.model.url;
    return this.reachableWithin();
  }

  /** Runs one program and answers its exit status; a missing program answers 1, never throws. */
  private async command(program: string, args: string[]): Promise<number> {
    const child = await import('node:child_process');
    return child.spawnSync(program, args, { stdio: 'ignore' }).status ?? 1;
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
