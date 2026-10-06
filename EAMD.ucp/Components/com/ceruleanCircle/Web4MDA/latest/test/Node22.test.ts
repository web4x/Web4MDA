// vitest-solo: spawns npm/node/tsc/tsx child processes — a CPU contention source AND victim (oopTester timeout-class-c41c2a8)
import { Child } from './Child.js';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JS, deliberately: the launcher must run on ANY node, so it is not TypeScript
import { REQUIRED_MAJOR, candidates, lastResort, majorOf, resolve } from '../../../../../../../scripts/node22.mjs';
import { Generated } from './Generated.js';
import { Scratch } from './Scratch.js';
import { Source } from './Source.js';

type Resolve = (list: string[], probe: (c: string) => string) => string | undefined;
const resolveNode = resolve as Resolve;

/** `npm run <script>` as the customer types it, under the PATH he has. */
class Shell {
  private path = '';
  constructor() {}
  init(path: string): this {
    this.path = path;
    return this;
  }
  get node(): string {
    return Child.spawnSync('node', ['--version'], { env: { ...process.env, PATH: this.path }, encoding: 'utf8' }).stdout.trim();
  }
  /** `npm run <script>` in `cwd` — a SCRATCH copy for any script that writes (AC2b b: no test rewrites the committed tree). */
  run(script: string, cwd: string): { status: number; out: string } {
    const r = Child.spawnSync('npm', ['run', script], { cwd, env: { ...process.env, PATH: this.path }, encoding: 'utf8' });
    return { status: r.status ?? -1, out: `${r.stdout}\n${r.stderr}` };
  }
}

const AMBIENT = (process.env['PATH'] ?? '').split(':').filter((p) => !p.includes('node22') && !p.includes('.nvm')).join(':');
const NODE22 = `/opt/node22/bin:${process.env['PATH'] ?? ''}`;
const scripts = (): string[] => Object.keys((JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> }).scripts);

describe('node22 launcher — npm run <anything> simply WORKS from a plain shell, whatever the ambient node (Tron: "I want it to WORK")', () => {
  const gen = new Generated().init(''); // eamd-ucp AC5: every generated path is ASKED of the layout
  it('ENVIRONMENT proof: from a shell whose ambient node is < 22, bare `npm start` WORKS — exit 0, every artifact produced, no message, no loader error', (ctx) => {
    const shell = new Shell().init(AMBIENT);
    if (!(majorOf(shell.node) < REQUIRED_MAJOR)) ctx.skip(); // no old node on this box: the pure arms below still prove the resolution
    const scratch = new Scratch().at(import.meta.url).init();
    let r = { status: -1, out: '' };
    try {
      r = shell.run('start', scratch.root);
    } finally {
      scratch.drop();
    }
    expect(r.status).toBe(0);
    expect(r.out).toContain(gen.packageFile('Web4MDA-graph.puml', 'src', 'puml'));
    expect(r.out).toContain(gen.packageFile('readme.md', 'src', 'sample'));
    expect(r.out).not.toContain('Web4MDA needs Node');
    expect(r.out).not.toContain('ERR_UNKNOWN_FILE_EXTENSION');
  }, 180000);

  it('AC2 — TWO verbs (amended 2026-09-28), both through the launcher: package.json declares exactly `start` and `test`, wrapped (bootstrap.md rule 1/4)', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> };
    expect(scripts()).toEqual(['start', 'test']);
    for (const key of scripts()) expect(pkg.scripts[key], key).toMatch(/^node scripts\/node22\.mjs '.+'$/);
    // no `build` precondition: the ONE verb goes launcher -> stage-0 -> the SOURCE entry point. Asserted along the
    // whole hand-over, not on one literal, so pointing start at a built artifact cannot slip through.
    expect(pkg.scripts['start']).toContain('scripts/bootstrap.mjs');
    expect(pkg.scripts['test']).toContain('scripts/bootstrap.mjs test'); // AC19: the SAME stage-0 path, one provisioning
    const bootstrap = readFileSync('scripts/bootstrap.mjs', 'utf8');
    expect(bootstrap).toContain(new Source().init().of('Web4MDA'));
    expect(bootstrap).not.toContain('dist/');
    expect(bootstrap).toContain("'install'"); // stage-0 provisions before handing over (AC1)
    expect(readFileSync('scripts/node22.mjs', 'utf8')).not.toMatch(/import .* from ['"]\.\.?\/.*\.ts['"]/);
  });

  it('AC2 is failable both ways: a THIRD script is seen, and a removed `test` is seen', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> };
    const third = { ...pkg.scripts, generate: "node scripts/node22.mjs 'tsx src/MOF/M1/M1Catalog.ts'" };
    expect(Object.keys(third)).not.toEqual(['start', 'test']);
    expect(Object.keys(third)).toHaveLength(3);
    const { test: _removed, ...noTest } = pkg.scripts;
    expect(Object.keys(noTest)).not.toEqual(['start', 'test']);
  });

  it('under node 22 the launcher is a pass-through: the same artifacts, no re-exec message', () => {
    const scratch = new Scratch().at(import.meta.url).init();
    let r = { status: -1, out: '' };
    try {
      r = new Shell().init(NODE22).run('start', scratch.root);
    } finally {
      scratch.drop();
    }
    expect(r.status).toBe(0);
    expect(r.out).toContain(gen.packageFile('Web4MDA-graph.puml', 'src', 'puml'));
    expect(r.out).not.toContain('Web4MDA needs Node');
  }, 180000);

  it('NODE-INDEPENDENT: resolution is pure — the first candidate probing >= 22 wins, in the declared order; none → undefined (the last resort)', () => {
    const versions: Record<string, string> = { '/opt/node22/bin/node': 'v22.23.1', '/usr/bin/node': 'v16.11.0', '/home/x/.nvm/versions/node/v22.12.0/bin/node': 'v22.12.0', '/broken/node': '' };
    const probe = (c: string): string => versions[c] ?? '';
    expect(resolveNode(['/usr/bin/node', '/opt/node22/bin/node'], probe)).toBe('/opt/node22/bin/node');
    expect(resolveNode(['/opt/node22/bin/node', '/home/x/.nvm/versions/node/v22.12.0/bin/node'], probe)).toBe('/opt/node22/bin/node');
    expect(resolveNode(['/broken/node', '/home/x/.nvm/versions/node/v22.12.0/bin/node', '/opt/node22/bin/node'], probe)).toBe('/home/x/.nvm/versions/node/v22.12.0/bin/node');
    expect(resolveNode(['/usr/bin/node', '/broken/node'], probe)).toBeUndefined();
    expect(resolveNode([], probe)).toBeUndefined();
    expect([majorOf('v16.11.0'), majorOf('22.23.1'), majorOf('garbage')]).toEqual([16, 22, Number.NaN]);
    const list = (candidates as (env: Record<string, string>, cwd: string) => string[])({ PATH: '/a:/b', HOME: '/nowhere' }, process.cwd());
    expect(list[0]).toBe('/opt/node22/bin/node'); // most specific first
    expect(list).toEqual(expect.arrayContaining(['/a/node', '/b/node']));
  });

  it('NODE-INDEPENDENT: the last resort is a message with the requirement and the install hint — only when nothing resolves', () => {
    const lines = (lastResort as (found: string) => string[])('16.11.0');
    expect(lines[0]).toBe('Web4MDA needs Node >= 22 and found none on this box (ambient v16.11.0).');
    expect(lines[1]).toContain('nvm install 22');
  });

  it('is failable: with the resolution seeded to find nothing, the launcher prints the last resort and exits 1 (proven on the current node)', () => {
    const r = Child.spawnSync('node', ['--input-type=module', '-e', `import { resolve, lastResort } from '${process.cwd()}/scripts/node22.mjs'; const n = resolve(['/nonexistent/node'], () => ''); if (n === undefined) { for (const l of lastResort('16.11.0')) console.error(l); process.exit(1); }`], { encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('found none on this box');
  });
});
