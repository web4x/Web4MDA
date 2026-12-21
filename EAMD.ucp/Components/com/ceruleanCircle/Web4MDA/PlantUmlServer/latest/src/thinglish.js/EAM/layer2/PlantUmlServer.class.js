import { NodeShell } from '../../../../../../latest/src/thinglish.js/EAM/layer2/NodeShell.class.js';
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

  get port() {
    const at = new URL(this.url);
    return at.port === '' ? (at.protocol === 'https:' ? '443' : '80') : at.port;
  }

  async ensure() {
    if (await this.isReachable()) return 'present';
    const container = this.model.container ?? 'plantuml-server';
    if ((await this.command('docker', ['info'])) === 0) {
      if ((await this.command('docker', ['start', container])) !== 0) await this.command('docker', ['run', '-d', '--name', container, '-p', `${this.port}:8080`, this.model.image ?? '']);
      if (await this.reachableWithin()) return 'docker';
    }
    if ((await this.command('java', ['-version'])) === 0 && (await this.served())) return 'java';
    throw new Error(`PlantUmlServer.ensure: no PlantUML server answers at ${this.url} and none could be provisioned. Remedies: upgrade docker to >= 20.10.10 (an older engine's seccomp profile stops the server's JVM), or run the server yourself with seccomp=unconfined (docker run -d --name ${container} --security-opt seccomp=unconfined -p ${this.port}:8080 ${this.model.image ?? ''}), or point PLANTUML_SERVER at a running server, or install java (it serves the pinned ${this.model.jar ?? ''}).`);
  }

  async reachableWithin() {
    const until = Date.now() + (this.model.wait ?? 60) * 1000;
    while (Date.now() < until) {
      if (await this.isReachable()) return true;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    return this.isReachable();
  }

  async served() {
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

  async command(program, args) {
    const child = await import('node:child_process');
    return child.spawnSync(program, args, { stdio: 'ignore' }).status ?? 1;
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
