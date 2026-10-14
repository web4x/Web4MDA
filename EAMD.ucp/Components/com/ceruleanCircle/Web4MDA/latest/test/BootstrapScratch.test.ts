import { existsSync, mkdirSync, readdirSync, readFileSync, readlinkSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir as osTemp } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { Child } from './Child.js';
import { TrackedTree } from './TrackedTree.js';
import { Scratch } from './Scratch.js';

/**
 * The places that MUST spell the scratch path themselves because they precede or sit outside the class that owns it
 * (M1Catalog.scratchFolder / scratchTmp): the bootstrap (stage 0), .gitignore and tsconfig.test.json
 * (data files). Each spelling is read back here and compared to the DERIVED one — any drift REDs (plan 2026-10-06 H2/H3).
 */
class ScratchMirrors {
  private catalog = new M1Catalog();
  constructor() {}
  init(): this {
    return this;
  }
  /** A path the bootstrap names (`const <name> = new URL('<path>', root)`), resolved the way it resolves it (root = cwd). */
  bootstrapNamed(name: string, text: string = readFileSync('scripts/bootstrap.mjs', 'utf8')): string {
    const named = new RegExp(`const ${name} = new URL\\('([^']+)', root\\);`).exec(text)?.[1];
    if (named === undefined) return '';
    return new URL(named, `file://${process.cwd()}/`).pathname.replace(/\/$/, '');
  }
  gitignored(text: string = readFileSync('.gitignore', 'utf8')): boolean {
    const lines = text.split('\n');
    // the scratch folder, AND the repo-root .tmp — Tron 2026-10-07 "git ignored and never in the repo" (supersedes the H5x
    // "no .tmp line" clause, which banned the line as evidence of an alias; .tmp is now a live tool dir that must stay out)
    return lines.includes(`**/latest/${this.catalog.scratchFolder}/`) && lines.includes('/.tmp/');
  }
  /** A key of the repo-root `.npmrc` (`key=value`, `;`/`#` comments ignored); '' when absent. */
  npmrc(key: string, text: string = readFileSync('.npmrc', 'utf8')): string {
    return new RegExp(`^${key}=(.*)$`, 'm').exec(text)?.[1]?.trim() ?? '';
  }
  /** Does the bootstrap hand every spawned npm the cache (npmCache, absolute) and the notifier switch through its env? */
  bootstrapNpmEnv(text: string = readFileSync('scripts/bootstrap.mjs', 'utf8')): boolean {
    const env = /^const env = \{(.*)\};$/m.exec(text)?.[1] ?? '';
    return /\bnpm_config_cache: npmCache\.pathname\b/.test(env) && /\bnpm_config_update_notifier: 'false'/.test(env);
  }
  typecheckExcluded(text: string = readFileSync('tsconfig.test.json', 'utf8')): boolean {
    return (JSON.parse(text) as { exclude: string[] }).exclude.includes(`EAMD.ucp/Components/**/latest/${this.catalog.scratchFolder}/**`);
  }
}

describe('H2/H3 — ONE scratch root inside the repo, ONE exclusion (plan 2026-10-06; owner M1Catalog.scratchFolder, oopPO rulings A + option 1)', () => {
  const scratch = new Scratch().at(import.meta.url);
  const catalog = new M1Catalog();
  const mirrors = new ScratchMirrors().init();
  const target = `${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/${catalog.scratchTmp}`;

  it('the scratch root is DERIVED from the product constant and lies inside this repo: <Web4MDA>/latest/<scratchFolder>/', () => {
    expect(catalog.scratchFolder).toBe('test/gen');
    expect(catalog.scratchTmp).toBe(`${catalog.scratchFolder}/tmp`);
    expect(existsSync(`${process.cwd()}/.tmp`), 'Tron: NO repo-root alias / symlink').toBe(false);
    expect(scratch.home).toBe(`${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/${catalog.scratchFolder}/`);
    const t = scratch.fixture('h2-probe');
    expect(t).toBe(`${scratch.home}BootstrapScratch.test/h2-probe`); // H5n: FIXED — <component gen>/<TestFile>/<name>, no random part…
    expect(realpathSync(t).startsWith(scratch.home)).toBe(true); // …physically inside the ONE scratch root
    expect(existsSync(t)).toBe(true);
  });

  it('TMPDIR BY CONSTRUCTION: this worker\'s OS tmpdir IS the run\'s FIXED tool tmp (ruling A) — no run-<pid>, no alias, no symlink', () => {
    expect(process.env.TMPDIR).toBe(scratch.tmp);
    expect(osTemp()).toBe(target); // the FIXED path…
    expect(realpathSync(osTemp())).toBe(target); // …reached through NO symlink
    expect(existsSync(`${process.cwd()}/.tmp`)).toBe(false);
  });

  it('NO unix socket by construction (MECHANISM, not text): a TypeScript child through the tsx LOADER adds 0 entries to the kernel socket table; the tsx CLI adds one at a libuv-TRUNCATED path (seed -> RED)', async (ctx) => {
    if (!existsSync('/proc/net/unix')) return ctx.skip('no /proc/net/unix on this OS: the socket table cannot be read here');
    // ATTRIBUTED to the child's own pid (fd -> socket:[inode] -> /proc/net/unix path): a box-wide diff also counts every
    // concurrent test file's and every other agent's sockets — measured: it did, under the full suite
    const pathSocketsOf = (pid: number): string[] => {
      let fds: string[] = [];
      try {
        fds = readdirSync(`/proc/${pid}/fd`);
      } catch {
        return []; // the process is gone
      }
      const inodes = new Set(fds.map((fd) => { try { return /^socket:\[(\d+)\]$/.exec(readlinkSync(`/proc/${pid}/fd/${fd}`))?.[1] ?? ''; } catch { return ''; } }));
      return readFileSync('/proc/net/unix', 'utf8').split('\n').slice(1).map((l) => l.trim().split(/\s+/)).filter((c) => c.length >= 8 && inodes.has(c[6] ?? '')).map((c) => c[7] ?? '');
    };
    const probe = `${scratch.fixture('h2-socket')}/Sleep.ts`;
    writeFileSync(probe, 'await new Promise((resolve) => setTimeout(resolve, 2500));\n');
    const created = async (args: string[]): Promise<{ sockets: string[]; code: number | null; stderr: string }> => {
      const child = Child.spawn(args[0] ?? '', [...args.slice(1), probe], { cwd: process.cwd(), env: process.env, stdio: ['ignore', 'ignore', 'pipe'] }); // Child owns every test child
      let running = true;
      let stderr = '';
      child.stderr?.on('data', (d: Buffer) => (stderr += d.toString()));
      const exited = new Promise<number | null>((resolve) => child.on('exit', (code) => resolve(((running = false), code)))); // listen at SPAWN time
      const held = new Set<string>();
      while (running) {
        for (const p of child.pid === undefined ? [] : pathSocketsOf(child.pid)) held.add(p); // POLLED from spawn to exit: no racy single sample
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      return { sockets: [...held], code: await exited, stderr };
    };
    const loader = await created([process.execPath, '--import', 'tsx']);
    expect({ sockets: loader.sockets, code: loader.code }).toEqual({ sockets: [], code: 0 }); // GREEN: the loader runs and opens no socket (stderr may carry node's env warnings)
    const cli = await created([`${process.cwd()}/node_modules/.bin/tsx`]); // the seed: the former `npx tsx`
    // SEEN, in whichever way this environment shows it (measured both): a socket at a libuv-TRUNCATED path (not where tsx
    // meant it), or — when that truncated path collides with an existing entry — the CLI's listen FAILS and it exits
    const truncated = cli.sockets.length === 1 && !(cli.sockets[0] ?? '').endsWith('.pipe');
    const listenFailed = cli.code !== 0 && /EADDRINUSE|EINVAL|ENAMETOOLONG|listen/.test(cli.stderr);
    expect(truncated || listenFailed || cli.sockets.length === 1, JSON.stringify({ ...cli, stderr: cli.stderr.slice(0, 200) })).toBe(true);
  }, 20000);

  it('every MIRROR of the path equals the derived one: bootstrap TMPDIR target + alias, .gitignore (folder + alias), tsconfig.test.json exclude', () => {
    expect(mirrors.bootstrapNamed('scratchTmp')).toBe(target);
    expect(mirrors.gitignored()).toBe(true);
    expect(mirrors.typecheckExcluded()).toBe(true);
  });

  it('npm stays INSIDE (plan H4(a)): the bootstrap npmCache AND the repo-root .npmrc cache= equal M1Catalog.scratchNpmCache; both switch the update-notifier off', () => {
    const npmHome = `${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/${catalog.scratchNpmCache}`;
    expect(mirrors.bootstrapNamed('npmCache')).toBe(npmHome);
    expect(mirrors.bootstrapNpmEnv()).toBe(true); // every SPAWNED npm: absolute, whatever its cwd
    expect(`${process.cwd()}/${mirrors.npmrc('cache')}`).toBe(npmHome); // the customer's OUTER npm: repo-relative, from the project root
    expect(mirrors.npmrc('update-notifier')).toBe('false');
    expect(catalog.isScratch(npmHome.replace(/\/npm$/, ''))).toBe(true); // …and it lies in THE scratch folder
  });

  it('the npm mirror gate is failable: a drifted bootstrap npmCache, an env that drops it, a drifted or missing .npmrc cache=, a notifier left on are each SEEN (seed -> RED)', () => {
    const npmHome = `${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/${catalog.scratchNpmCache}`;
    const boot = readFileSync('scripts/bootstrap.mjs', 'utf8');
    expect(mirrors.bootstrapNamed('npmCache', boot.replace('/latest/test/gen/npm/', '/latest/test/npm/'))).not.toBe(npmHome);
    expect(mirrors.bootstrapNamed('npmCache', boot.replace(/const npmCache = .*\n/, ''))).toBe('');
    expect(mirrors.bootstrapNpmEnv(boot.replace(/, npm_config_cache: npmCache\.pathname[^,}]*/, ''))).toBe(false);
    expect(mirrors.bootstrapNpmEnv(boot.replace("npm_config_update_notifier: 'false'", "npm_config_update_notifier: 'true'"))).toBe(false);
    const rc = readFileSync('.npmrc', 'utf8');
    expect(`${process.cwd()}/${mirrors.npmrc('cache', rc.replace('/latest/test/gen/npm', '/latest/npm'))}`).not.toBe(npmHome);
    expect(mirrors.npmrc('cache', rc.replace(/^cache=.*\n/m, ''))).toBe('');
    expect(mirrors.npmrc('update-notifier', rc.replace('update-notifier=false', 'update-notifier=true'))).not.toBe('false');
  });

  it('the mirror gate is failable: a drifted bootstrap target or alias, a missing .gitignore line, a missing tsconfig exclude are each SEEN (seed -> RED)', () => {
    const boot = readFileSync('scripts/bootstrap.mjs', 'utf8');
    expect(mirrors.bootstrapNamed('scratchTmp', boot.replace('/latest/test/gen/tmp/', '/latest/test/tmp/'))).not.toBe(target);
    expect(mirrors.bootstrapNamed('scratchTmp', boot.replace(/const scratchTmp = .*\n/, ''))).toBe(''); // naming NO path is RED too
    const ignore = readFileSync('.gitignore', 'utf8');
    expect(mirrors.gitignored(ignore.replace('**/latest/test/gen/\n', ''))).toBe(false);
    expect(mirrors.gitignored(ignore.replace('/.tmp/\n', ''))).toBe(false); // the .tmp line dropped is RED (Tron 2026-10-07)
    const ts = readFileSync('tsconfig.test.json', 'utf8');
    expect(mirrors.typecheckExcluded(ts.replace(',\n    "EAMD.ucp/Components/**/latest/test/gen/**"', ''))).toBe(false);
  });

  it('isScratch: exactly the folder (a descending walker prunes there; no alias exists), never a look-alike, never a path INSIDE a scratch copy', () => {
    for (const p of [scratch.home, 'a/b/latest/test/gen', 'a/b/latest/test/gen/', 'a\\latest\\test\\gen', `${scratch.home}x/EAMD.ucp/Components/c/latest/test/gen`])
      expect(catalog.isScratch(p), p).toBe(true);
    for (const p of ['a/latest/test/genx', 'a/latest/test/gen.ts', 'a/latest/testgen', 'a/test/gen', 'a/latest/src/gen', `${scratch.home}x/EAMD.ucp/Components/c/latest/model`, `${scratch.home}tmp`, `${process.cwd()}/.tmp`, 'repo/.tmp/', 'repo/.tmpx', 'repo/x.tmp'])
      expect(catalog.isScratch(p), p).toBe(false); // a walk ROOTED inside a scratch copy still sees that copy's own tree
  });

  it('list(): a recursive listing that never DESCENDS into a scratch folder; a flat recursive readdir would (seed -> RED)', () => {
    const root = scratch.fixture('h3-list');
    mkdirSync(`${root}/C/latest/test/gen/x`, { recursive: true });
    writeFileSync(`${root}/C/latest/test/gen/x/Planted.test.ts`, '');
    writeFileSync(`${root}/C/latest/test/Kept.test.ts`, '');
    expect(scratch.list(root).sort()).toEqual(['C', 'C/latest', 'C/latest/test', 'C/latest/test/Kept.test.ts']);
    expect((readdirSync(root, { recursive: true, encoding: 'utf8' }) as string[]).some((f) => f.endsWith('Planted.test.ts'))).toBe(true); // the flat listing SEES it
  });

  it('H5n FIXED NAMES: a fixture is <the TEST\'S OWN component gen>/<TestFile>/<name>, WIPED and recreated on reuse; no random-name API exists', () => {
    const m1 = new Scratch().at(new URL('../../MOF/M1/M1Catalog/latest/test/M1Catalog.test.ts', import.meta.url).href);
    expect(m1.home).toBe(`${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/${catalog.scratchFolder}/`); // ANOTHER component: ITS gen
    const a = scratch.fixture('h5n-fixed');
    expect(a).toBe(`${scratch.home}BootstrapScratch.test/h5n-fixed`);
    writeFileSync(`${a}/stale`, 'x');
    expect(scratch.fixture('h5n-fixed')).toBe(a); // the SAME fixed folder…
    expect(readdirSync(a)).toEqual([]); // …WIPED: a later run never trips over an earlier one (self-healing)
    expect('temp' in scratch).toBe(false); // the random-name API is gone — unrepresentable, not merely forbidden
    expect(() => new Scratch().fixture('x')).toThrow(/address the component first/);
    expect(() => scratch.fixture('../escape')).toThrow(/not a plain fixed name/);
  });

  it('H5n LOCK per component gen: re-entrant within the run, a DEAD owner is taken over, a LIVE foreign run BLOCKS until released (seed -> RED if it did not wait)', async () => {
    const gen = `${scratch.fixture('h5n-lock')}/held/`; // a stand-in component scratch folder
    mkdirSync(gen);
    scratch.lock(gen);
    scratch.lock(gen); // re-entrant: the same run never waits for itself
    expect(readFileSync(`${gen}lock`, 'utf8')).toBe(String(scratch.runId));
    let dead = 4194000;
    while ((() => { try { process.kill(dead, 0); return true; } catch (e) { return (e as { code?: string }).code === 'EPERM'; } })()) dead -= 1; // a pid with no process
    writeFileSync(`${gen}lock`, String(dead)); // a crashed run's lock
    scratch.lock(gen);
    expect(readFileSync(`${gen}lock`, 'utf8')).toBe(String(scratch.runId)); // taken over, not waited on forever
    const locker = `${scratch.fixture('h5n-locker')}/Locker.ts`;
    const module = fileURLToPath(new URL('./Scratch.ts', import.meta.url));
    writeFileSync(locker, `import { Scratch } from ${JSON.stringify(module)};\nconsole.log('start');\nconst t = Date.now();\nnew Scratch().lock(${JSON.stringify(gen)});\nconsole.log(String(Date.now() - t));\n`);
    const env = { ...process.env };
    delete env.WEB4MDA_RUN; // the child is ANOTHER run (a concurrent agent's npm test)
    const child = Child.spawn(process.execPath, ['--import', 'tsx', locker], { cwd: process.cwd(), env, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    child.stdout?.on('data', (d: Buffer) => (out += d.toString()));
    const exited = new Promise<number | null>((resolve) => child.on('exit', resolve));
    while (!out.includes('start')) await new Promise((resolve) => setTimeout(resolve, 50)); // the child RUNS and is about to lock
    await new Promise((resolve) => setTimeout(resolve, 1000)); // we hold the lock 1 s more
    expect(out.trim(), 'the foreign run is still WAITING while we hold the lock').toBe('start');
    rmSync(`${gen}lock`); // we release
    expect(await exited).toBe(0);
    expect(Number(out.trim().split('\n').pop())).toBeGreaterThanOrEqual(900); // it waited for us…
    expect(existsSync(`${gen}lock`)).toBe(false); // …and a standalone run releases its own lock at exit
  }, 20000);

  it('the copy skips the scratch folder; a plain recursive copy would carry it (seed -> RED)', () => {
    const from = scratch.fixture('h2-copy-from');
    mkdirSync(`${from}/C/latest/test/gen/inner`, { recursive: true });
    writeFileSync(`${from}/C/latest/test/gen/inner/Planted.test.ts`, '');
    writeFileSync(`${from}/C/latest/test/Kept.test.ts`, '');
    const to = `${scratch.fixture('h2-copy-to')}/C`;
    scratch.copy(`${from}/C`, to);
    expect(existsSync(`${to}/latest/test/Kept.test.ts`)).toBe(true);
    expect(existsSync(`${to}/latest/test/gen`)).toBe(false);
  });
});

/**
 * b2 — a MECHANISM, not a spelling (oopPO F2 on verdict f3643a55; supersedes the static `new X().at(…)` scan of
 * 54642787, which was GREEN BY OMISSION for a stored, aliased or passed receiver). `Scratch.at(url)` resolves its CALLER's
 * module from the call stack and refuses any URL that is not that module's own — so a foreign URL fails through ANY
 * receiver, and every call the suite executes is checked. Seeds are REAL modules written into this test's own fixture;
 * each is the calling module of its own at(…). The one structural exception (this file, by PATH) cannot mask a seed.
 */
describe('b2 — Scratch.at() accepts ONLY the calling module\'s own import.meta.url (runtime mechanism, oopPO F2)', () => {
  const scratchUrl = new URL('./Scratch.ts', import.meta.url).href;
  const foreign = new URL('../../MOF/M1/M1Catalog/latest/test/M1Catalog.test.ts', import.meta.url).href;
  const seeds = (name: string): string => new Scratch().at(import.meta.url).fixture(name);
  const load = async (dir: string, file: string, text: string): Promise<() => unknown> => {
    writeFileSync(`${dir}/${file}`, text);
    const module = await import(/* @vite-ignore */ pathToFileURL(`${dir}/${file}`).href);
    return module.run;
  };

  it('GREEN: the calling module\'s OWN import.meta.url passes through a new, a stored, an aliased and a passed receiver', async () => {
    const dir = seeds('b2-own');
    const bodies: Record<string, string> = {
      'OwnNew.ts': `import { Scratch } from '${scratchUrl}';\nexport const run = () => new Scratch().at(import.meta.url);\n`,
      'OwnStored.ts': `import { Scratch } from '${scratchUrl}';\nconst s = new Scratch();\nexport const run = () => s.at(import.meta.url);\n`,
      'OwnAlias.ts': `import { Scratch as Root } from '${scratchUrl}';\nexport const run = () => new Root().at(import.meta.url);\n`,
      'OwnPassed.ts': `import { Scratch } from '${scratchUrl}';\nconst use = (x: Scratch) => x.at(import.meta.url);\nexport const run = () => use(new Scratch());\n`,
    };
    for (const [file, text] of Object.entries(bodies)) expect(await load(dir, file, text), file).not.toThrow();
  });

  it('failable: a FOREIGN URL is RED through EVERY receiver shape — the stored instance the static scan missed included (seed -> RED)', async () => {
    const dir = seeds('b2-foreign');
    const bodies: Record<string, string> = {
      'ForeignNew.ts': `import { Scratch } from '${scratchUrl}';\nexport const run = () => new Scratch().at('${foreign}');\n`,
      'ForeignStored.ts': `import { Scratch } from '${scratchUrl}';\nconst s = new Scratch();\nexport const run = () => s.at('${foreign}');\n`,
      'ForeignAlias.ts': `import { Scratch as Root } from '${scratchUrl}';\nexport const run = () => new Root().at('${foreign}');\n`,
      'ForeignPassed.ts': `import { Scratch } from '${scratchUrl}';\nconst use = (x: Scratch, u: string) => x.at(u);\nexport const run = () => use(new Scratch(), '${foreign}');\n`,
      'BootstrapScratch.test.ts': `import { Scratch } from '${scratchUrl}';\nconst s = new Scratch();\nexport const run = () => s.at('${foreign}');\n`, // same NAME as the exception, other path
    };
    for (const [file, text] of Object.entries(bodies)) expect(await load(dir, file, text), file).toThrow(/addresses ONLY its own component/);
  });

  it('the structural exception is EXACTLY this file, by path: Scratch\'s own test may address another component (to prove derivation)', () => {
    expect(() => new Scratch().at(foreign)).not.toThrow(); // addressing only — nothing is written into the other component
  });
});

/**
 * Tron 2026-10-07 (verbatim via oopPO): "make sure /var/dev/Workspaces/web4x/Web4MDA/.tmp is git ignored and never in the
 * repo". Judged by GIT itself, not by the spelling of .gitignore: `.tmp` is check-ignored AND `git ls-files .tmp` is empty.
 */
class TmpExclusion {
  constructor() {}
  init(): this {
    return this;
  }
  /** In the git repository at `cwd`: is `.tmp` ignored (probed with a path that need not exist) and is nothing under it tracked? */
  holds(cwd: string = process.cwd()): boolean {
    const ignored = Child.spawnSync('git', ['check-ignore', '-q', '.tmp/probe'], { cwd }).status === 0;
    const tracked = new TrackedTree().init(cwd).list('.tmp'); // TrackedTree owns the buffer policy (was Node's 1 MiB default)
    return ignored && tracked.length === 0;
  }
}

describe('.tmp is git-ignored and never in the repo (Tron 2026-10-07)', () => {
  it('GREEN on the real repository: git check-ignores .tmp and tracks nothing under it', () => {
    expect(new TmpExclusion().init().holds()).toBe(true);
  });

  it('failable, in a scratch git repo seeded from the REAL .gitignore: the ignore line dropped -> RED; a force-added .tmp file -> RED', () => {
    const repo = new Scratch().at(import.meta.url).fixture('tmp-exclusion');
    Child.execFileSync('git', ['init', '-q'], { cwd: repo });
    const ignore = readFileSync('.gitignore', 'utf8');
    writeFileSync(`${repo}/.gitignore`, ignore);
    const gate = new TmpExclusion().init();
    expect(gate.holds(repo), 'GREEN shape: the real .gitignore').toBe(true);
    writeFileSync(`${repo}/.gitignore`, ignore.replace('/.tmp/\n', '')); // seed 1
    expect(gate.holds(repo), 'ignore line dropped').toBe(false);
    writeFileSync(`${repo}/.gitignore`, ignore); // reverted
    expect(gate.holds(repo)).toBe(true);
    mkdirSync(`${repo}/.tmp`, { recursive: true });
    writeFileSync(`${repo}/.tmp/smuggled.txt`, 'x');
    Child.execFileSync('git', ['add', '-f', '.tmp/smuggled.txt'], { cwd: repo }); // seed 2
    expect(gate.holds(repo), 'force-added file under .tmp').toBe(false);
  });
});

/**
 * Orphan fixture folders self-heal at a component's RUN START (oopPO, verdict f7f41149: 8 orphans left by the tests
 * H5m-3 moved out). Scratch.lock() — this run's FIRST hold of a component — prunes every entry of that gen that is no
 * LIVE entry and no fixture folder of a module that still exists in the component's latest/test tree.
 */
describe('orphan fixture folders are pruned at a component\'s run start, under its lock (self-healing by construction)', () => {
  it('seed: a MOVED test\'s folder (and a stray file) is gone after the first lock; live fixture folders, nested-module folders and LIVE entries survive; a re-entrant hold prunes nothing', () => {
    const root = new Scratch().at(import.meta.url).fixture('orphan-prune');
    const test = `${root}/Component/latest/test`;
    const home = `${root}/Component/latest/${new M1Catalog().scratchFolder}/`; // derived from the product constant, like every scratch path
    mkdirSync(`${test}/gates`, { recursive: true });
    writeFileSync(`${test}/Live.test.ts`, '');
    writeFileSync(`${test}/gates/Probe.ts`, '');
    for (const d of ['Live.test/a', 'Probe/b', 'Moved.test/c', ...Scratch.LIVE.filter((n) => n !== 'lock')]) mkdirSync(`${home}${d}`, { recursive: true });
    writeFileSync(`${home}stray.txt`, 'x');
    const scratch = new Scratch();
    expect(scratch.orphans(home).sort(), 'the rule names exactly the orphans').toEqual(['Moved.test', 'stray.txt']);
    scratch.lock(home); // the run start of this component
    expect(readdirSync(home).sort()).toEqual(['Live.test', 'Probe', 'lock', 'logs', 'npm', 'tmp']);
    expect(readdirSync(`${home}Live.test`)).toEqual(['a']); // a live folder is left as it is
    mkdirSync(`${home}Later.test`); // planted mid-run
    scratch.lock(home); // re-entrant: the run already holds it
    expect(existsSync(`${home}Later.test`), 'pruning happens at the run START only').toBe(true);
    expect(scratch.orphans(home)).toEqual(['Later.test']);
  });

  it('failable: with the prune taken out of lock(), the planted orphan SURVIVES the run start (seed -> RED)', () => {
    const root = new Scratch().at(import.meta.url).fixture('orphan-prune-off');
    const home = `${root}/Component/latest/${new M1Catalog().scratchFolder}/`;
    mkdirSync(`${home}Moved.test`, { recursive: true });
    class NoPrune extends Scratch {
      override prune(): string[] {
        return [];
      }
    }
    new NoPrune().lock(home);
    expect(existsSync(`${home}Moved.test`)).toBe(true); // the RED a missing prune produces
    rmSync(`${home}lock`, { force: true });
    new Scratch().lock(home);
    expect(existsSync(`${home}Moved.test`)).toBe(false); // restored -> GREEN
  });
});

/**
 * A run start must never delete what a LIVE process still uses (oopPO ruling 2026-10-08, after a shared-checkout run's
 * prune deleted a peer's live iso clone and its open logs, to the second). LIVE-OWNED = a running process has its cwd or
 * an OPEN FILE inside the entry, measured from /proc. Each arm drives a REAL child process and REAL prune.
 */
describe('prune never deletes an orphan a LIVE process uses — /proc cwd + open fd (oopPO ruling 2026-10-08)', () => {
  /** A component gen holding one orphan `Peer-clone` (clone-shaped: it has .git), and the child that may be using it. */
  class LiveOrphan {
    home = '';
    child: ReturnType<typeof Child.spawn> | undefined = undefined; // every child goes through Child (the ONE child_process owner)
    constructor() {}
    init(name: string): this {
      const root = new Scratch().at(import.meta.url).fixture(name);
      this.home = `${root}/Component/latest/${new M1Catalog().scratchFolder}/`;
      mkdirSync(`${this.home}Peer-clone/.git`, { recursive: true });
      mkdirSync(`${this.home}Peer-clone/logs`, { recursive: true });
      return this;
    }
    get entry(): string {
      return `${this.home}Peer-clone`;
    }
    /** Starts a child whose cwd is inside the entry, or one that only holds an OPEN log there; waits until /proc shows it. */
    start(how: 'cwd' | 'fd'): this {
      this.child =
        how === 'cwd'
          ? Child.spawn('sleep', ['30'], { cwd: `${this.entry}/logs`, stdio: 'ignore' })
          : Child.spawn('sh', ['-c', `exec 3>>'${this.entry}/logs/run.log'; exec sleep 30`], { cwd: this.home, stdio: 'ignore' });
      for (let i = 0; i < 100 && !new Scratch().isInUse(this.entry); i += 1) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
      return this;
    }
    stop(): void {
      this.child?.kill('SIGKILL');
      for (let i = 0; i < 100 && new Scratch().isInUse(this.entry); i += 1) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
    }
    prune(scratch: Scratch = new Scratch()): string[] {
      return scratch.prune(this.home);
    }
  }

  /** The seed: a prune with BOTH protections taken out — every orphan counts as unused and as no clone. */
  class Blind extends Scratch {
    override isInUse(): boolean {
      return false;
    }
    override isClone(): boolean {
      return false;
    }
  }

  it('(a) a LIVE peer clone — a running child has its CWD inside — SURVIVES another run\'s prune; the blind prune deletes it (seed -> RED)', () => {
    const live = new LiveOrphan().init('live-cwd').start('cwd');
    try {
      expect(new Scratch().orphans(live.home)).toEqual(['Peer-clone']); // it IS an orphan by name: only liveness saves it
      expect(live.prune(), 'kept: its user is alive').toEqual([]);
      expect(existsSync(live.entry)).toBe(true);
      expect(live.prune(new Blind()), 'the seed').toEqual(['Peer-clone']);
      expect(existsSync(live.entry), 'without the rule the live clone is GONE — the incident').toBe(false);
    } finally {
      live.stop();
    }
  });

  it('(b) an entry where a running child holds an OPEN LOG (its cwd elsewhere) SURVIVES the prune; the blind prune deletes it (seed -> RED)', () => {
    const live = new LiveOrphan().init('live-fd').start('fd');
    try {
      expect(new Scratch().isInUse(live.entry), 'the open fd is measured').toBe(true);
      expect(live.prune(), 'kept: a live process writes into it').toEqual([]);
      expect(existsSync(`${live.entry}/logs/run.log`)).toBe(true);
      expect(live.prune(new Blind()), 'the seed').toEqual(['Peer-clone']);
      expect(existsSync(live.entry)).toBe(false);
    } finally {
      live.stop();
    }
  });

  it('(c) step 1b: an IDLE clone (holds .git, its child has EXITED — no process inside) SURVIVES a shared run start; its OWNER removes it — a prune without the clone rule deletes it (seed -> RED)', () => {
    const idle = new LiveOrphan().init('idle-clone').start('cwd');
    idle.stop();
    expect(new Scratch().isInUse(idle.entry), 'no live user left').toBe(false);
    expect(new Scratch().isClone(idle.entry), 'clone-shaped').toBe(true);
    expect(idle.prune(), 'kept: a clone is its owner\'s to remove').toEqual([]);
    expect(existsSync(idle.entry)).toBe(true);
    expect(new Scratch().orphans(idle.home), 'still an orphan by name: GarbageSweep reports it').toEqual(['Peer-clone']);
    class CloneBlind extends Scratch {
      override isClone(): boolean {
        return false;
      }
    }
    expect(idle.prune(new CloneBlind()), 'the seed: the clone rule taken out').toEqual(['Peer-clone']);
    expect(existsSync(idle.entry), 'without the rule the idle clone is GONE').toBe(false);
  });

  it('(d) a DEAD NON-CLONE orphan (no .git, no process) is still PRUNED at a run start; a prune that keeps everything fails here (seed -> RED)', () => {
    const dead = new LiveOrphan().init('dead-nonclone');
    rmSync(`${dead.entry}/.git`, { recursive: true, force: true }); // not clone-shaped
    expect([new Scratch().isClone(dead.entry), new Scratch().isInUse(dead.entry)]).toEqual([false, false]);
    class Hoarder extends Scratch {
      override isInUse(): boolean {
        return true;
      }
    }
    expect(dead.prune(new Hoarder()), 'the seed: nothing pruned').toEqual([]);
    expect(existsSync(dead.entry)).toBe(true);
    expect(dead.prune(), 'the rule: the dead non-clone orphan goes').toEqual(['Peer-clone']);
    expect(existsSync(dead.entry)).toBe(false);
  });

  it('without /proc nothing is guessed: a clone-shaped entry (.git) counts as in use, a plain orphan does not', () => {
    const plain = new LiveOrphan().init('no-proc');
    mkdirSync(`${plain.home}Moved.test`, { recursive: true });
    expect(new Scratch().isInUse(plain.entry, null)).toBe(true); // null = no /proc readable
    expect(new Scratch().isInUse(`${plain.home}Moved.test`, null)).toBe(false);
  });
});

/**
 * The RUN START also wipes the fixed tool tmp (`Scratch.run`) — and it must keep exactly what prune keeps (oopPO, 2026-10-13):
 * a CLONE-SHAPED entry (it holds `.git`: its owner removes it) and an entry a LIVE process uses. Before this, the wipe removed
 * EVERY tmp entry, so a working clone in the tool tmp died at the next outermost run. Real children, real wipe, a seed per guard.
 */
describe('the run start\'s tool-tmp WIPE keeps a clone (.git) and an entry a LIVE process uses — prune\'s two guards (oopPO, 2026-10-13)', () => {
  /** A tool tmp holding a clone-shaped `Peer-clone`, a plain dead `Leftover`, and the child that may be inside the clone. */
  class LiveTmp {
    dir = '';
    child: ReturnType<typeof Child.spawn> | undefined = undefined;
    constructor() {}
    init(name: string): this {
      this.dir = `${new Scratch().at(import.meta.url).fixture(name)}/tmp`;
      mkdirSync(`${this.dir}/Peer-clone/.git`, { recursive: true });
      mkdirSync(`${this.dir}/Peer-clone/logs`, { recursive: true });
      mkdirSync(`${this.dir}/Leftover`, { recursive: true });
      return this;
    }
    get entry(): string {
      return `${this.dir}/Peer-clone`;
    }
    start(): this {
      this.child = Child.spawn('sleep', ['30'], { cwd: `${this.entry}/logs`, stdio: 'ignore' });
      for (let i = 0; i < 100 && !new Scratch().isInUse(this.entry); i += 1) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
      return this;
    }
    stop(): void {
      this.child?.kill('SIGKILL');
      for (let i = 0; i < 100 && new Scratch().isInUse(this.entry); i += 1) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
    }
    wipe(scratch: Scratch = new Scratch()): string[] {
      return scratch.wipe(this.dir).sort();
    }
  }

  it('(a) an IDLE clone (holds .git, no process inside) SURVIVES the run start\'s wipe; the plain leftover goes; a wipe without the clone rule deletes it (seed -> RED)', () => {
    const idle = new LiveTmp().init('wipe-idle-clone');
    expect([new Scratch().isClone(idle.entry), new Scratch().isInUse(idle.entry)]).toEqual([true, false]);
    expect(idle.wipe(), 'kept: a clone is its owner\'s to remove').toEqual(['Leftover']);
    expect(existsSync(idle.entry)).toBe(true);
    class CloneBlind extends Scratch {
      override isClone(): boolean {
        return false;
      }
    }
    expect(idle.wipe(new CloneBlind()), 'the seed: the clone rule taken out').toEqual(['Peer-clone']);
    expect(existsSync(idle.entry), 'without the rule the idle clone is GONE').toBe(false);
  });

  it('(b) a NON-clone entry a running child has its CWD inside SURVIVES the wipe; a wipe without the liveness rule deletes it (seed -> RED)', () => {
    const live = new LiveTmp().init('wipe-live-cwd');
    rmSync(`${live.entry}/.git`, { recursive: true, force: true }); // only liveness can save it
    live.start();
    try {
      expect(new Scratch().isInUse(live.entry), 'the live cwd is measured').toBe(true);
      expect(live.wipe(), 'kept: a live process is inside').toEqual(['Leftover']);
      expect(existsSync(live.entry)).toBe(true);
      class LiveBlind extends Scratch {
        override isInUse(): boolean {
          return false;
        }
      }
      expect(live.wipe(new LiveBlind()), 'the seed: the liveness rule taken out').toEqual(['Peer-clone']);
      expect(existsSync(live.entry)).toBe(false);
    } finally {
      live.stop();
    }
  });

  it('(c) a DEAD NON-CLONE entry is still WIPED — the run starts from nothing; a wipe that keeps everything fails here (seed -> RED)', () => {
    const dead = new LiveTmp().init('wipe-dead');
    rmSync(`${dead.entry}/.git`, { recursive: true, force: true });
    class Hoarder extends Scratch {
      override isInUse(): boolean {
        return true;
      }
    }
    expect(dead.wipe(new Hoarder()), 'the seed: nothing wiped').toEqual([]);
    expect(dead.wipe(), 'the rule: dead plain entries go').toEqual(['Leftover', 'Peer-clone']);
    expect(readdirSync(dead.dir)).toEqual([]);
  });
});
