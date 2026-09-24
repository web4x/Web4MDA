import { UcpUnit } from './UcpUnit.class.js';

export class NodeShell extends UcpUnit {
  constructor() {
    super();
  }

  get isNode() {
    return globalThis.process?.versions?.node !== undefined;
  }

  async rootUrl() {
    const { existsSync } = await import('node:fs');
    let url = new URL('../', import.meta.url);
    for (let up = 0; up < 20; up += 1) {
      if (existsSync(new URL('.git', url))) return url;
      const parent = new URL('../', url);
      if (parent.href === url.href) break;
      url = parent;
    }
    return new URL('../', import.meta.url);
  }

  async root() {
    return decodeURIComponent((await this.rootUrl()).pathname).replace(/\/$/, '');
  }

  async exists(relativePath) {
    const { existsSync } = await import('node:fs');
    return existsSync(new URL(relativePath, await this.rootUrl()));
  }

  async installed() {
    return this.exists('node_modules');
  }

  async run(command) {
    const child = await import('node:child_process');
    const root = await this.root();
    const result = child.spawnSync('node', [`${root}/scripts/node22.mjs`, command], { stdio: 'inherit', cwd: root });
    return result.status ?? 1;
  }

  async install() {
    if (await this.installed()) return true;
    await this.run('npm install --no-audit --no-fund');
    return this.installed();
  }

  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {
    return super.start(argv, entry);
  }
}

NodeShell.start();
