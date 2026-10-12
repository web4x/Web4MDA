import { NodeShellModel } from '../layer3/NodeShellModel.class.js';
import { NodeJSFile } from '../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/NodeJSFile.class.js';
import { UcpUnit } from './UcpUnit.class.js';

export class NodeShell extends UcpUnit<NodeShellModel> {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpUnit: [NodeShellModel] };
  }

  protected defaultModel(): NodeShellModel {
    return new NodeShellModel();
  }

  get isNode(): boolean {
    return globalThis.process?.versions?.node !== undefined;
  }

  async packageRoot(): Promise<{ url: URL; marker: string }> {
    return this.nearest('package.json');
  }

  async repositoryRoot(): Promise<{ url: URL; marker: string }> {
    return this.nearest('.git');
  }

  private async nearest(marker: string): Promise<{ url: URL; marker: string }> {
    const searched = [];
    let url = new URL('../', import.meta.url);
    for (let up = 0; up < 40; up += 1) {
      searched.push(url.pathname);
      const at = new NodeJSFile().init({
        name: decodeURIComponent(new URL(marker, url).pathname), // a ROOT unit: its name is its absolute place
      });
      if (await at.exists()) return { url, marker };
      const parent = new URL('../', url);
      if (parent.href === url.href) break;
      url = parent;
    }
    throw new Error(`NodeShell: no ${marker} found in any ancestor of ${import.meta.url} — searched ${searched.join(', ')}`);
  }

  async root(): Promise<string> {
    return decodeURIComponent((await this.packageRoot()).url.pathname).replace(/\/$/, '');
  }

  async exists(relativePath: string): Promise<boolean> {
    const at = new NodeJSFile().init({
      name: decodeURIComponent(new URL(relativePath, (await this.packageRoot()).url).pathname),
    });
    return at.exists();
  }

  async installed(): Promise<boolean> {
    return this.exists('node_modules');
  }

  async run(command: string): Promise<number> {
    const child = await import('node:child_process');
    const root = await this.root();
    const result = child.spawnSync('node', [`${root}/scripts/node22.mjs`, command], { stdio: 'inherit', cwd: root });
    return result.status ?? 1;
  }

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
