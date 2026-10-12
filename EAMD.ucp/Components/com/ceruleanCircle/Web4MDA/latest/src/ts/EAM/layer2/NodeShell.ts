import { NodeShellModel } from '../layer3/NodeShellModel.js';
import { NodeJSFile } from '../../../../../DefaultFile/latest/src/ts/EAM/layer2/NodeJSFile.js';
import { UcpUnit } from './UcpUnit.js';

/**
 * NodeShell — the Node-only capability of this repository, as a class: where the roots are (`packageRoot()` and
 * `repositoryRoot()`, each by its OWN marker, each reporting that marker and throwing when it is absent — never an
 * absolute literal and never a positional guess, bootstrap.md rule 8 / AC15), whether this project's npm units are
 * present, and how to run a command under Node >= 22 by REUSING `scripts/node22.mjs` (rule 4).
 * It carries NO static `node:` import either: every Node module is reached by dynamic import behind the `isNode`
 * guard (rule 3), so this class is catalogued like any other and its generated JS stays browser-clean.
 */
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

  /** A unit HAS a uuid (spec/ucp.md U): a NodeShell is born with its NodeShellModel. */
  protected defaultModel(): NodeShellModel {
    return new NodeShellModel();
  }

  /** Is there a Node to work with? */
  get isNode(): boolean {
    return globalThis.process?.versions?.node !== undefined;
  }

  /**
   * The nearest enclosing PACKAGE: the closest ancestor of this module carrying `package.json`. This is what every
   * caller here means — `node_modules` sits beside `package.json` by npm's own definition, commands resolve from
   * there, and the component tree (`EAMD.ucp/Components/`) belongs to the package. Answers the root AND the marker it was found by, so a gate can assert
   * the MECHANISM instead of inferring it from where files landed (AC15 arm a). THROWS, naming every directory
   * searched, when the marker is absent anywhere up the chain — refuse rather than guess (AC15 arm b).
   */
  async packageRoot(): Promise<{ url: URL; marker: string }> {
    return this.nearest('package.json');
  }

  /**
   * The nearest enclosing REPOSITORY: the closest ancestor carrying `.git`. A DIFFERENT question from
   * `packageRoot()` — under a deployed component tree the two diverge — so it is a separate accessor and there is
   * NO precedence rule anywhere: nothing silently chooses for the caller.
   */
  async repositoryRoot(): Promise<{ url: URL; marker: string }> {
    return this.nearest('.git');
  }

  /** The nearest ancestor carrying `marker`, with the marker it was found by; throws naming every directory searched. */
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

  /** The package root as a path. */
  async root(): Promise<string> {
    return decodeURIComponent((await this.packageRoot()).url.pathname).replace(/\/$/, '');
  }

  /** Does a path under the package root exist? (`relativePath` is relative to that root, always — AC15.) */
  async exists(relativePath: string): Promise<boolean> {
    const at = new NodeJSFile().init({
      name: decodeURIComponent(new URL(relativePath, (await this.packageRoot()).url).pathname),
    });
    return at.exists();
  }

  /** Are this project's npm units installed? (Beside `package.json`, by npm's definition.) */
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
