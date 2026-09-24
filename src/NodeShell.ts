import { UcpUnit } from './UcpUnit.js';

/**
 * NodeShell — the Node-only capability of this repository, as a class: where the root is (located via `.git`,
 * never an absolute literal — bootstrap.md rule 8), whether this project's npm units are present, and how to run
 * a command under Node >= 22 by REUSING `scripts/node22.mjs` (rule 4: nothing re-implements version resolution).
 * It carries NO static `node:` import either: every Node module is reached by dynamic import behind the `isNode`
 * guard (rule 3), so this class is catalogued like any other and its generated JS stays browser-clean.
 */
export class NodeShell extends UcpUnit {
  constructor() {
    super();
  }

  /** Is there a Node to work with? */
  get isNode(): boolean {
    return globalThis.process?.versions?.node !== undefined;
  }

  /** The Web4MDA root as a file URL: the nearest ancestor of this module that holds `.git`. */
  async rootUrl(): Promise<URL> {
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

  /** The Web4MDA root as a path. */
  async root(): Promise<string> {
    return decodeURIComponent((await this.rootUrl()).pathname).replace(/\/$/, '');
  }

  /** Does a path under the root exist? (`relativePath` is relative to the root, always — rule 8.) */
  async exists(relativePath: string): Promise<boolean> {
    const { existsSync } = await import('node:fs');
    return existsSync(new URL(relativePath, await this.rootUrl()));
  }

  /** Are this project's npm units installed? */
  async installed(): Promise<boolean> {
    return this.exists('node_modules');
  }

  /**
   * Runs a command from the root under Node >= 22 by INVOKING the committed shim `scripts/node22.mjs`
   * (rule 4 — the shim stays the one place that resolves a Node version); answers its exit code.
   */
  async run(command: string): Promise<number> {
    const child = await import('node:child_process');
    const root = await this.root();
    const result = child.spawnSync('node', [`${root}/scripts/node22.mjs`, command], { stdio: 'inherit', cwd: root });
    return result.status ?? 1;
  }

  /** Provisions the npm units when they are missing; answers whether they are present afterwards. */
  async install(): Promise<boolean> {
    if (await this.installed()) return true;
    await this.run('npm install --no-audit --no-fund');
    return this.installed();
  }

  static override start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    return super.start(argv, entry);
  }
}

NodeShell.start();
