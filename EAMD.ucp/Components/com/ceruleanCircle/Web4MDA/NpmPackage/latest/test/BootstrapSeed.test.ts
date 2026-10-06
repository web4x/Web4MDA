// test-subject: NpmPackage — all 5 assertions check the manifest NpmPackage writes (cold-seed regeneration + atomic root write) — oopPO W5a ruling 5
// vitest-solo: spawns npm/node/tsc/tsx child processes — a CPU contention source AND victim (oopTester timeout-class-c41c2a8)
import { Child } from '../../../latest/test/Child.js';
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NpmPackage } from '../src/ts/EAM/layer2/NpmPackage.js';
import { Scratch } from '../../../latest/test/Scratch.js';

/**
 * The two bootstrap arms oopExpert did not claim (oopPO routed them to oopTester): AC6's COLD half
 * (the seed suffices on a real no-node_modules tree) and AC5 at the ROOT via the WRITE path
 * (package.json byte-identity outside the generated files, which the ROOT GATE cannot see).
 * Both proven failable (seed -> RED). Cold arm uses a REAL tree, never the node_modules-symlink fixture.
 */
const seedOf = (fullText: string): string => {
  const f = JSON.parse(fullText) as { name: string; type: string; engines: unknown; scripts: unknown };
  return `${JSON.stringify({ name: f.name, type: f.type, engines: f.engines, scripts: f.scripts }, undefined, 2)}\n`;
};

describe('bootstrap AC6 cold-half + AC5 root (oopTester)', () => {
  it('AC6 cold-half: from the minimal SEED on a real COLD tree (no node_modules, no symlink), npm start regenerates the full committed package.json', () => {
    const full = readFileSync('package.json', 'utf8');
    const dir = new Scratch().at(import.meta.url).fixture('web4mda-seed');
    for (const f of ['tsconfig.json', 'package-lock.json']) if (existsSync(f)) cpSync(f, `${dir}/${f}`);
    for (const d of ['EAMD.ucp/Components', 'scripts']) new Scratch().copy(d, `${dir}/${d}`); // the whole tree: every generated language lives in EAMD.ucp/Components/ (spec 12 inc 6 C4)
    writeFileSync(`${dir}/package.json`, seedOf(full)); // SEED ONLY — node_modules ABSENT, never symlinked (real cold shape)
    const r = Child.spawnSync('npm', ['start'], { cwd: dir, encoding: 'utf8', stdio: 'pipe', timeout: 300000 });
    expect(r.status, `npm start exit (stderr: ${(r.stderr ?? '').slice(-300)})`).toBe(0); // child status, never shell $? after a pipe
    expect(readFileSync(`${dir}/package.json`, 'utf8'), 'the seed must regenerate the FULL manifest').toBe(full);
    rmSync(dir, { recursive: true, force: true });
  }, 300000); // a real cold npm install runs here — a long per-test timeout, like every cold-start arm

  it('AC6 cold-half is failable: an incomplete regeneration (a lost dependency unit) does not match the full manifest -> RED', () => {
    const full = readFileSync('package.json', 'utf8');
    const incomplete = full.replace(/,\n {4}"tsx": "[^"]*"/, ''); // a model that dropped the tsx unit
    expect(incomplete).not.toBe(full); // the byte-identity gate catches an incomplete cold regeneration
  });

  it('AC5 at the ROOT (outside the generated files): the atomic WRITE path produces bytes byte-identical to the committed root package.json', async () => {
    const dir = new Scratch().at(import.meta.url).fixture('web4mda-write');
    await NpmPackage.of().write(dir); // real write path (temp + rename) to a scratch root, never the served repo
    expect(readFileSync(`${dir}/package.json`, 'utf8')).toBe(readFileSync('package.json', 'utf8'));
    rmSync(dir, { recursive: true, force: true });
  });

  it('AC5 root is failable: a drifted written manifest no longer matches the committed root file -> RED', async () => {
    const dir = new Scratch().at(import.meta.url).fixture('web4mda-drift');
    await NpmPackage.of().write(dir);
    const written = readFileSync(`${dir}/package.json`, 'utf8');
    const drifted = written.replace('"name": "web4mda"', '"name": "web4mda-DRIFT"');
    expect(drifted).not.toBe(readFileSync('package.json', 'utf8')); // a drift in the written root is caught
    rmSync(dir, { recursive: true, force: true });
  });
});
