import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GarbageSweep, SweepReport } from './gates/GarbageSweep.js';
import { Scratch } from './Scratch.js';

/**
 * The H5b sweep gate (plan 2026-10-06), proven FAILABLE on FAKE roots inside the repo scratch — never on the real OS temp
 * root: each pattern kind is planted and must be counted, a clean tree must count 0 over a non-empty TOTAL (no hollow
 * green), and the harness-owned `claude-0` must come back SKIPPED with its reason — counted in TOTAL, never silently
 * excluded — even when garbage sits inside it.
 */
class FakeRoots {
  static readonly C1 = 'comp/C1/latest/test/gen';
  static readonly C2 = 'comp/C2/latest/test/gen';
  private dir = '';
  constructor() {}

  init(): this {
    this.dir = new Scratch().at(import.meta.url).fixture('h5b-sweep');
    // two components, each with its OWN gen (H5n): C1 holds the run's caches, C2 a lock + the fixture folder of a test it HAS
    for (const d of ['tmp/other-team', 'home/someone', `${FakeRoots.C1}/logs`, `${FakeRoots.C1}/npm`, `${FakeRoots.C1}/tmp/node-compile-cache`, `${FakeRoots.C1}/tmp/tsx-0`, `${FakeRoots.C2}/Other.test`]) {
      mkdirSync(`${this.dir}/${d}`, { recursive: true });
    }
    writeFileSync(`${this.dir}/${FakeRoots.C2}/lock`, '1');
    writeFileSync(`${this.dir}/${FakeRoots.C2.replace(/\/gen$/, '')}/Other.test.ts`, '');
    return this;
  }

  plant(relative: string, text = ''): void {
    const path = `${this.dir}/${relative}`;
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }

  plantDir(relative: string): void {
    mkdirSync(`${this.dir}/${relative}`, { recursive: true });
  }

  remove(relative: string): void {
    rmSync(`${this.dir}/${relative}`, { recursive: true, force: true });
  }

  reports(): SweepReport[] {
    return new GarbageSweep().init(`${this.dir}/tmp`, `${this.dir}/home`, [`${this.dir}/${FakeRoots.C1}`, `${this.dir}/${FakeRoots.C2}`]).sweep();
  }

  report(prefix: string): SweepReport {
    const r = this.reports().find((x) => x.pattern.endsWith(prefix));
    if (r === undefined) throw new Error(`no pattern ending in ${prefix}`);
    return r;
  }

  get root(): string {
    return this.dir;
  }

  drop(): void {
    rmSync(this.dir, { recursive: true, force: true });
  }
}

describe('GarbageSweep — the H5b sweep (plan 2026-10-06), failable on fake roots', () => {
  const fake = new FakeRoots();
  beforeAll(() => fake.init());
  afterAll(() => fake.drop());

  it('a clean tree counts 0 in EVERY pattern over a non-empty TOTAL (not a hollow green); TOTAL = CHECKED + SKIPPED', () => {
    const reports = fake.reports();
    expect(reports).toHaveLength(GarbageSweep.TEMP_NAMES.length + 2 + GarbageSweep.HOME_NAMES.length + 1);
    for (const r of reports) {
      expect(r.found, r.pattern).toEqual([]);
      expect(r.total, r.pattern).toBeGreaterThan(0);
      expect(r.checked + r.skipped.length, r.pattern).toBe(r.total);
    }
  });

  it('failable by NAME: every OS-temp and home pattern counts exactly its planted entry', () => {
    for (const p of GarbageSweep.TEMP_NAMES) fake.plantDir(`tmp/${p}x`);
    for (const p of GarbageSweep.HOME_NAMES) fake.plantDir(`home/${p}x`);
    for (const p of GarbageSweep.TEMP_NAMES) expect(fake.report(`/tmp/${p}*`).found, p).toEqual([`${fake.root}/tmp/${p}x`]);
    for (const p of GarbageSweep.HOME_NAMES) expect(fake.report(`/home/${p}*`).found, p).toEqual([`${fake.root}/home/${p}x`]);
    for (const p of GarbageSweep.TEMP_NAMES) fake.remove(`tmp/${p}x`);
    for (const p of GarbageSweep.HOME_NAMES) fake.remove(`home/${p}x`);
    expect(fake.reports().flatMap((r) => r.found)).toEqual([]);
  });

  it('failable by CONTENT: an ssr cache referencing this repo (new or old layout) is counted; another team\'s is not', () => {
    fake.plant('tmp/vite-ours/ssr/a.mjs', 'import x from "/var/x/EAMD.ucp/Components/com/y.js";');
    fake.plant('tmp/vite-old/ssr/deep/b.mjs', 'from "/repo/src/MOF/M1/M1Class.ts"');
    fake.plant('tmp/vite-theirs/ssr/c.mjs', 'import y from "/home/team/app/index.js";');
    const r = fake.report('/src/MOF/');
    expect(r.found.sort()).toEqual([`${fake.root}/tmp/vite-old/ssr`, `${fake.root}/tmp/vite-ours/ssr`]);
    for (const d of ['vite-ours', 'vite-old', 'vite-theirs']) fake.remove(`tmp/${d}`);
  });

  it('failable by CONTENT: ONE planted tmp.* holding an OOSH colour env file is FOUND 1 (the M2OoshGate mktemp leak Tron found)', () => {
    const pattern = 'or referencing /EAMD.ucp/Components/ | /src/MOF/';
    expect(fake.report(pattern).found).toEqual([]);
    fake.plant('tmp/tmp.OoshColour/color.env', 'COLOR_RED="\\e[31m"\n');
    expect(fake.report(pattern).found).toEqual([`${fake.root}/tmp/tmp.OoshColour`]);
    // ours by a repo reference too; NOT ours: a foreign tmp.*, an EMPTY tmp.* (no evidence), a colour file outside tmp.*
    fake.plant('tmp/tmp.RepoRef/script.sh', 'source /var/dev/x/EAMD.ucp/Components/com/y/oosh/odocker\n');
    fake.plant('tmp/tmp.Foreign/notes.txt', 'another tool\n');
    fake.plantDir('tmp/tmp.Empty');
    fake.plant('tmp/not-mktemp/color.env', 'COLOR_RED=x\n');
    expect(fake.report(pattern).found.sort()).toEqual([`${fake.root}/tmp/tmp.OoshColour`, `${fake.root}/tmp/tmp.RepoRef`]);
    for (const d of ['tmp.OoshColour', 'tmp.RepoRef', 'tmp.Foreign', 'tmp.Empty', 'not-mktemp']) fake.remove(`tmp/${d}`);
    expect(fake.report(pattern).found).toEqual([]);
  });

  it('claude-0 is SKIPPED with its reason in every OS-temp pattern — counted in TOTAL, garbage inside it never read', () => {
    fake.plantDir('tmp/claude-0/session/web4mda-hidden/ssr');
    fake.plant('tmp/claude-0/session/web4mda-hidden/ssr/z.mjs', '/EAMD.ucp/Components/');
    const temp = fake.reports().filter((r) => r.pattern.startsWith(`${fake.root}/tmp/`));
    expect(temp).toHaveLength(GarbageSweep.TEMP_NAMES.length + 2);
    for (const r of temp) {
      expect(r.skipped.map((s) => s.path), r.pattern).toEqual([`${fake.root}/tmp/claude-0`]);
      expect(r.skipped[0]?.reason, r.pattern).toContain('harness-owned');
      expect(r.found, r.pattern).toEqual([]);
      expect(r.checked + r.skipped.length, r.pattern).toBe(r.total);
    }
    fake.remove('tmp/claude-0');
  });

  it('in-repo scratch (H5n, EVERY component gen): beyond the live entries is counted — ANY run-<pid> (the pre-H5n random shape, live or dead), a fixture folder of a test the component does NOT have; the fixture of a test it HAS, the lock and the caches are not', () => {
    const c1 = `${fake.root}/${FakeRoots.C1}`;
    const c2 = `${fake.root}/${FakeRoots.C2}`;
    fake.plantDir(`${FakeRoots.C1}/stray`);
    fake.plantDir(`${FakeRoots.C1}/tmp/web4mda-pipeline-leftover`);
    fake.plantDir(`${FakeRoots.C1}/tmp/run-999999999`);
    fake.plantDir(`${FakeRoots.C1}/tmp/run-${process.pid}`); // even a LIVE pid: no run makes a run-<pid> folder any more
    fake.plantDir(`${FakeRoots.C2}/Gone.test`); // a fixture of a test C2 does not have (moved or deleted)
    fake.plantDir(`${FakeRoots.C1}/tmp/ViteNamedIt/ssr`); // the run's Vite SSR cache: LIVE
    fake.plantDir(`${FakeRoots.C1}/tmp/ViteLike/ssr`);
    fake.plantDir(`${FakeRoots.C1}/tmp/ViteLike/more`); // ssr AND something else: not the Vite shape, counted
    expect(fake.report('gens)').found.sort()).toEqual(
      [`${c1}/stray`, `${c1}/tmp/ViteLike`, `${c1}/tmp/run-999999999`, `${c1}/tmp/run-${process.pid}`, `${c1}/tmp/web4mda-pipeline-leftover`, `${c2}/Gone.test`].sort(),
    );
    for (const d of [`${FakeRoots.C1}/stray`, `${FakeRoots.C1}/tmp/web4mda-pipeline-leftover`, `${FakeRoots.C1}/tmp/run-999999999`, `${FakeRoots.C1}/tmp/run-${process.pid}`, `${FakeRoots.C2}/Gone.test`, `${FakeRoots.C1}/tmp/ViteNamedIt`, `${FakeRoots.C1}/tmp/ViteLike`]) fake.remove(d);
    expect(fake.report('gens)').found).toEqual([]);
    expect(fake.report('gens)').total).toBe(7); // C1: logs npm tmp + 2 caches; C2: lock + Other.test — every entry CHECKED, none skipped
  });

  it('step 1b: a CLONE-SHAPED orphan (it holds .git) in a component gen is REPORTED by name — prune keeps it for its owner, the sweep names it', () => {
    const c1 = `${fake.root}/${FakeRoots.C1}`;
    fake.plantDir(`${FakeRoots.C1}/Idle-clone/.git`); // the seed: a peer's idle clone left in a shared gen
    try {
      expect(fake.report('gens)').found).toEqual([`${c1}/Idle-clone`]);
    } finally {
      rmSync(`${c1}/Idle-clone`, { recursive: true, force: true });
    }
    expect(fake.report('gens)').found).toEqual([]);
  });
});
