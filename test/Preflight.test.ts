import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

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

describe('preflight — the entry point explains itself (customer-hit: Tron ran npm run generate under node 16)', () => {
  it('under an old node the generate scripts FAIL FAST with the requirement and the fix — never ERR_UNKNOWN_FILE_EXTENSION', (ctx) => {
    const old = new Invocation().init(SYSTEM);
    const major = Number(old.node.replace('v', '').split('.')[0]);
    if (!(major < 22)) ctx.skip(); // this box's ambient node is not old: the seed is not available here (visible skip)
    for (const script of ['generate', 'generate:graph', 'generate:oosh', 'generate:sample']) {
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
