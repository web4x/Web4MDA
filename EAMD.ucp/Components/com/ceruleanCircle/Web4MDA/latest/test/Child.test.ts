import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Child } from './Child.js';
import { Scratch } from './Scratch.js';

/** Every file under a root's `<Component>/latest/test/` folders that REFERENCES node:child_process, in any spelling. */
class ChildProcessReferences {
  private root = 'EAMD.ucp/Components';
  constructor() {}
  init(root: string = 'EAMD.ucp/Components'): this {
    this.root = root;
    return this;
  }
  /** Derived over the whole tree, never a list: an import, a type import, `import()`, `require()`, an export-from — all name the module string. */
  files(): string[] {
    return this.walk(this.root).filter((f) => /['"`](node:)?child_process['"`]/.test(readFileSync(f, 'utf8')));
  }
  private walk(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const path = `${dir}/${e.name}`;
      if (e.isDirectory()) return new M1Catalog().isScratch(path) ? [] : this.walk(path); // H3: the ONE exclusion
      return `/${path.slice(this.root.length)}`.includes('/latest/test/') && /\.(ts|mjs|js)$/.test(e.name) ? [path] : []; // RELATIVE to the walk root
    });
  }
}

describe('Child — the ONE owner of test child processes (spec 12 inc 5b chunk A2): every child runs with TSX_DISABLE_CACHE=1', () => {
  it('BY CONSTRUCTION: no test file other than Child.ts references node:child_process (derived over every component test folder)', () => {
    expect(new ChildProcessReferences().init().files()).toEqual(['EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Child.ts']);
  });

  it('is failable: a test file that spawns directly — in ANY spelling — is SEEN; a mention outside a test folder is not (seed -> RED)', () => {
    const root = new Scratch().at(import.meta.url).fixture('web4mda-child');
    try {
      mkdirSync(`${root}/Comp/latest/test`, { recursive: true });
      mkdirSync(`${root}/Comp/latest/src`, { recursive: true });
      writeFileSync(`${root}/Comp/latest/test/Clean.test.ts`, "import { Child } from './Child.js';\n");
      writeFileSync(`${root}/Comp/latest/src/Server.ts`, `const cp = await import('node:${['child', 'process'].join('_')}');\n`); // production code: not this gate's scope
      expect(new ChildProcessReferences().init(root).files()).toEqual([]);
      const mod = ['child', 'process'].join('_'); // spelled apart, so THIS gate's own text never names the module
      const seeds: Record<string, string> = {
        'Named.test.ts': `import { spawnSync } from 'node:${mod}';\n`,
        'Bare.test.ts': `import { execFileSync } from '${mod}';\n`,
        'TypeOnly.ts': `import type { ChildProcess } from 'node:${mod}';\n`,
        'Dynamic.test.ts': `const cp = await import('node:${mod}');\n`,
        'Require.mjs': `const cp = require(\`${mod}\`);\n`,
        'ReExport.ts': `export { spawn } from "node:${mod}";\n`,
      };
      for (const [file, text] of Object.entries(seeds)) writeFileSync(`${root}/Comp/latest/test/${file}`, text);
      const seen = new ChildProcessReferences().init(root).files().map((f) => f.split('/').pop());
      expect(seen.sort()).toEqual(Object.keys(seeds).sort());
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('every spawn shape carries TSX_DISABLE_CACHE=1 into the child — and keeps a caller-supplied env', async () => {
    const script = "process.stdout.write(`${process.env.TSX_DISABLE_CACHE}|${process.env.WEB4MDA_PROBE ?? ''}`)";
    const env = { ...process.env, WEB4MDA_PROBE: 'kept' };
    expect(Child.spawnSync(process.execPath, ['-e', script], { encoding: 'utf8' }).stdout).toBe('1|');
    expect(Child.spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', env }).stdout).toBe('1|kept');
    expect(Child.execFileSync(process.execPath, ['-e', script], { encoding: 'utf8', env })).toBe('1|kept');
    expect(Child.execSync(`"${process.execPath}" -e "${script.replace(/"/g, '\\"').replace(/`/g, '\\`').replace(/\$/g, '\\$')}"`, { encoding: 'utf8' })).toBe('1|');
    const spawned = Child.spawn(process.execPath, ['-e', script], { env, stdio: ['ignore', 'pipe', 'ignore'] });
    let out = '';
    spawned.stdout?.on('data', (d: Buffer) => (out += d.toString()));
    await new Promise((resolve) => spawned.on('close', resolve));
    expect(out).toBe('1|kept');
  });
});
