import { NodeJSFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/NodeJSFile.js';
import { NodeJSFolder } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';
import { PlantUmlServerError } from './PlantUmlServerError.js';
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
   * image, then awaited (bounded); (3) java works -> the pinned jar, cached in this component's scratch, is served locally;
   * (4) otherwise ONE named PlantUmlServerError carrying the MEASURED cause and its remedy (start one on localhost).
   * Answers HOW it is there, so a gate asserts the mechanism.
   */
  async ensure(): Promise<string> {
    if (await this.isReachable()) return 'present';
    const container = this.model.container ?? 'plantuml-server';
    const local = `start a PlantUML server on localhost:${this.port} yourself (the port comes from PLANTUML_SERVER, default 8089)`;
    let cause = 'docker is not available';
    let remedy = `${local}, or install docker or java`;
    if ((await this.command('docker', ['info'])) === 0) {
      if ((await this.command('docker', ['start', container])) !== 0) await this.command('docker', ['run', '-d', '--name', container, '-p', `${this.port}:8080`, this.model.image ?? '']);
      if (await this.reachableWithin()) return 'docker';
      const log = await this.output('docker', ['logs', '--tail', '20', container]);
      if (/pthread_create failed \(EPERM\)|clone3/.test(log)) {
        cause = `the container ${container} started but its JVM could not create threads (pthread_create EPERM): this docker engine's seccomp profile blocks clone3`;
        remedy = `upgrade docker to >= 20.10.10, or ${local} with seccomp=unconfined (docker run -d --name ${container} --security-opt seccomp=unconfined -p ${this.port}:8080 ${this.model.image ?? ''})`;
      } else if ((await this.command('docker', ['inspect', container])) !== 0) {
        cause = `docker could not run the container ${container} from ${this.model.image ?? ''}`;
        remedy = `${local} (docker run -d --name ${container} -p ${this.port}:8080 ${this.model.image ?? ''})`;
      } else {
        cause = `the container ${container} did not answer at ${this.url} within ${this.model.wait ?? 60} s (last log line: ${log.split('\n').filter((l) => l.trim() !== '').pop() ?? 'none'})`;
        remedy = local;
      }
    }
    if ((await this.command('java', ['-version'])) === 0) {
      if (await this.served()) return 'java';
      cause = `${cause}; java could not serve the pinned ${this.model.jar ?? ''}`;
    } else {
      cause = `${cause}; java is not available`;
    }
    throw new PlantUmlServerError().init(`PlantUmlServer.ensure: no PlantUML server answers at ${this.url}. Cause: ${cause}. Remedy: ${remedy}.`);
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

  /**
   * The java rung: the pinned jar, downloaded ONCE through the file units into this component's own scratch
   * (`<component>/latest/test/gen/plantuml/`, DERIVED from where this class is — never a stored path), served by
   * PlantUML's own picoweb on `port`; the url gains `/plantuml` and is exported to the generate steps.
   */
  private async served(): Promise<boolean> {
    const child = await import('node:child_process');
    const dir = decodeURIComponent(new URL('../../../../../latest/test/gen/plantuml/', import.meta.url).pathname).replace(/\/$/, '');
    const jar = new NodeJSFile().init({
      name: `${dir}/${(this.model.jar ?? '').split('/').pop() ?? 'plantuml.jar'}`,
    });
    if (!(await jar.exists())) {
      const res = await fetch(this.model.jar ?? '');
      if (!res.ok) return false;
      await new NodeJSFolder()
        .init({
          name: dir,
        })
        .create();
      await jar.writeBytes(new Uint8Array(await res.arrayBuffer()));
    }
    child.spawn('java', ['-jar', jar.path, `-picoweb:${this.port}`], { detached: true, stdio: 'ignore' }).unref();
    this.model.url = `${this.url}/plantuml`;
    if (globalThis.process !== undefined) globalThis.process.env['PLANTUML_SERVER'] = this.model.url;
    return this.reachableWithin();
  }

  /** Runs one program and answers its exit status; a missing program answers 1, never throws. */
  private async command(program: string, args: string[]): Promise<number> {
    const child = await import('node:child_process');
    return child.spawnSync(program, args, { stdio: 'ignore' }).status ?? 1;
  }

  /** Runs one program and answers everything it printed (stdout, then stderr) — the evidence a cause is measured from. */
  private async output(program: string, args: string[]): Promise<string> {
    const child = await import('node:child_process');
    const result = child.spawnSync(program, args, { encoding: 'utf8' });
    return `${result.stdout ?? ''}${result.stderr ?? ''}`;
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
