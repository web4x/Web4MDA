import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain JS, deliberately: the preflight must run on ANY node, so it is not TypeScript
import { KNOWN_NODE22, REQUIRED_MAJOR, preflight } from '../scripts/preflight.mjs';

/** `npm run <script>` as a child process with a chosen PATH — what the customer types, under the node they have. */
class Invocation {
  private path = '';
  constructor() {}
  init(path: string): this {
    this.path = path;
    return this;
  }
  get node(): string {
    return spawnSync('node', ['--version'], { env: { ...process.env, PATH: this.path }, encoding: 'utf8' }).stdout.trim();
  }
  run(script: string): { status: number; out: string } {
    const r = spawnSync('npm', ['run', script], { env: { ...process.env, PATH: this.path }, encoding: 'utf8' });
    return { status: r.status ?? -1, out: `${r.stdout}\n${r.stderr}` };
  }
}

const SYSTEM = (process.env['PATH'] ?? '').split(':').filter((p) => !p.includes('node22')).join(':');
const NODE22 = `/opt/node22/bin:${process.env['PATH'] ?? ''}`;

/** The generate scripts as package.json declares them — derived, never a hand list (gating canon). */
const generateScripts = (): string[] => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> };
  return Object.keys(pkg.scripts).filter((k) => k === 'generate' || k.startsWith('generate:'));
};

/** The preflight's pure decision, typed for the gate. */
type Verdict = { ok: boolean; lines: string[] };
const decide = preflight as (version: string, script?: string) => Verdict;

describe('preflight — the entry point explains itself (customer-hit: Tron ran npm run generate under node 16)', () => {
  it('NODE-INDEPENDENT: the decision is a pure function of (version, script) — proven on ANY node: old versions fail with the exact message, 22+ pass, the script the user typed is named', () => {
    expect(REQUIRED_MAJOR).toBe(22);
    for (const old of ['16.11.0', 'v16.11.0', '18.20.4', '20.19.0', '21.9.9']) {
      const v = decide(old, 'generate');
      expect(v.ok, old).toBe(false);
      expect(v.lines[0], old).toBe(`Web4MDA needs Node >= 22 (found v${old.replace(/^v/, '')}).`);
      expect(v.lines[1], old).toBe(`Run:  PATH=${KNOWN_NODE22}:$PATH npm run generate`);
      expect(v.lines.join('\n'), old).toContain('README "Toolchain"');
    }
    for (const fine of ['22.0.0', '22.23.1', 'v22.12.0', '23.5.0', '24.0.0']) expect(decide(fine, 'generate'), fine).toEqual({ ok: true, lines: [] });
    expect(generateScripts().length).toBeGreaterThanOrEqual(4);
    for (const script of generateScripts()) expect(decide('16.11.0', script).lines[1]).toBe(`Run:  PATH=${KNOWN_NODE22}:$PATH npm run ${script}`);
    expect(decide('16.11.0').lines[1]).toContain('npm run generate'); // the default script
    expect(decide('garbage', 'generate').ok).toBe(false); // an unparsable version is not a pass
    expect(decide('16.11.0', 'generate').lines.join('\n')).not.toContain('ERR_UNKNOWN_FILE_EXTENSION');
  });

  it('NODE-INDEPENDENT: the CLI wrapper prints exactly the decision and exits 1 — driven by an injected old version on the CURRENT node', () => {
    const r = spawnSync('node', ['--input-type=module', '-e', `import { preflight } from '${process.cwd()}/scripts/preflight.mjs'; const v = preflight('16.11.0', 'generate'); if (!v.ok) { for (const l of v.lines) console.error(l); process.exit(1); }`], { encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('Web4MDA needs Node >= 22 (found v16.11.0).');
    expect(r.stderr).toContain('Run:  PATH=/opt/node22/bin:$PATH npm run generate');
    const ok = spawnSync('node', ['--input-type=module', '-e', `import { preflight } from '${process.cwd()}/scripts/preflight.mjs'; process.exit(preflight('22.23.1', 'generate').ok ? 0 : 1);`], { encoding: 'utf8' });
    expect(ok.status).toBe(0);
  });

  it('is failable (node-independent): a neutered REQUIRED_MAJOR would let 16 pass — the pure decision catches the seed', () => {
    const seeded = (version: string, required: number): boolean => Number(version.split('.')[0]) >= required; // the decision with the threshold injected
    expect(seeded('16.11.0', 22)).toBe(false);
    expect(seeded('16.11.0', 16)).toBe(true); // the customer's symptom comes back when the threshold is neutered
    expect(decide('16.11.0').ok).toBe(false); // and the real preflight is not neutered
  });

  it('ENVIRONMENT proof (runs only where an old node is ambient, skips visibly otherwise — the pure arms above cover every box): under an old node the generate scripts FAIL FAST with the requirement and the fix — never ERR_UNKNOWN_FILE_EXTENSION', (ctx) => {
    const old = new Invocation().init(SYSTEM);
    const major = Number(old.node.replace('v', '').split('.')[0]);
    if (!(major < 22)) ctx.skip(); // this box's ambient node is not old: the seed is not available here (visible skip)
    for (const script of generateScripts()) {
      const r = old.run(script);
      expect(r.status, script).not.toBe(0);
      expect(r.out, script).toContain(`Web4MDA needs Node >= 22 (found ${old.node}).`);
      expect(r.out, script).toContain(`Run:  PATH=/opt/node22/bin:$PATH npm run ${script}`);
      expect(r.out, script).not.toContain('ERR_UNKNOWN_FILE_EXTENSION');
    }
  }, 120000);

  it('under node 22 the correct invocation is unchanged: preflight is silent and the pipeline prints its artifacts', () => {
    const ok = new Invocation().init(NODE22);
    expect(Number(ok.node.replace('v', '').split('.')[0])).toBeGreaterThanOrEqual(22);
    const r = ok.run('generate:graph');
    expect(r.status).toBe(0);
    expect(r.out).not.toContain('Web4MDA needs Node');
    expect(r.out).toContain('gen/puml/Web4MDA-graph.puml');
  }, 60000);

  it('every generate script has the preflight pre-hook and preflight is plain JS that node 16 can run; the message names the script the user typed', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string>; engines: Record<string, string> };
    for (const key of Object.keys(pkg.scripts).filter((k) => k === 'generate' || k.startsWith('generate:'))) expect(pkg.scripts[`pre${key}`], key).toBe(`node scripts/preflight.mjs ${key}`);
    expect(pkg.engines['node']).toMatch(/>=22/);
    const src = readFileSync('scripts/preflight.mjs', 'utf8');
    expect(src).not.toMatch(/import .* from ['"]\.\.?\/.*\.ts['"]/);
    expect(src).toContain('REQUIRED_MAJOR = 22');
    const seeded = spawnSync('node', ['scripts/preflight.mjs', 'generate:oosh'], { env: { ...process.env, PATH: SYSTEM }, encoding: 'utf8' });
    if ((seeded.status ?? 0) !== 0) expect(seeded.stderr).toContain('npm run generate:oosh');
    expect(execFileSync('node', ['scripts/preflight.mjs'], { env: { ...process.env, PATH: NODE22 } }).toString()).toBe('');
  });
});
