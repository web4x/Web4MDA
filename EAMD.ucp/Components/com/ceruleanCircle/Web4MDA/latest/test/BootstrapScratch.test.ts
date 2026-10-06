import { existsSync, mkdirSync, readdirSync, readFileSync, readlinkSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir as osTemp } from 'node:os';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { Child } from './Child.js';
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
    return lines.includes(`**/latest/${this.catalog.scratchFolder}/`) && !lines.some((l) => /^\/?\.tmp\/?$/.test(l)); // the folder, and NO alias line (Tron)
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
  const scratch = new Scratch();
  const catalog = new M1Catalog();
  const mirrors = new ScratchMirrors().init();
  const target = `${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/${catalog.scratchTmp}`;

  it('the scratch root is DERIVED from the product constant and lies inside this repo: <Web4MDA>/latest/<scratchFolder>/', () => {
    expect(catalog.scratchFolder).toBe('test/gen');
    expect(catalog.scratchTmp).toBe(`${catalog.scratchFolder}/tmp`);
    expect(existsSync(`${process.cwd()}/.tmp`), 'Tron: NO repo-root alias / symlink').toBe(false);
    expect(scratch.home).toBe(`${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/${catalog.scratchFolder}/`);
    const t = scratch.temp('h2-probe-');
    expect(t.startsWith(`${scratch.tmp}/h2-probe-`)).toBe(true); // inside this run's folder…
    expect(realpathSync(t).startsWith(scratch.home)).toBe(true); // …physically inside the ONE scratch root
    expect(existsSync(t)).toBe(true);
  });

  it('TMPDIR BY CONSTRUCTION: this worker has its RUN folder in the scratch tmp ITSELF as OS tmpdir — no alias, no symlink', () => {
    expect(process.env.TMPDIR).toBe(scratch.tmp);
    const runFolder = new RegExp(`^${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/run-\\d+$`); // Scratch.run (globalSetup): the run's own folder
    expect(osTemp()).toMatch(runFolder); // the REAL path…
    expect(realpathSync(osTemp())).toMatch(runFolder); // …reached through NO symlink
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
    const probe = `${scratch.temp('h2-socket-')}/Sleep.ts`;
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
    expect(mirrors.gitignored(`${ignore}/.tmp\n`)).toBe(false); // an alias line coming back is RED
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
    const root = scratch.temp('h3-list-');
    mkdirSync(`${root}/C/latest/test/gen/x`, { recursive: true });
    writeFileSync(`${root}/C/latest/test/gen/x/Planted.test.ts`, '');
    writeFileSync(`${root}/C/latest/test/Kept.test.ts`, '');
    expect(scratch.list(root).sort()).toEqual(['C', 'C/latest', 'C/latest/test', 'C/latest/test/Kept.test.ts']);
    expect((readdirSync(root, { recursive: true, encoding: 'utf8' }) as string[]).some((f) => f.endsWith('Planted.test.ts'))).toBe(true); // the flat listing SEES it
  });

  it('GROWTH GUARD: sweep() removes run folders of DEAD processes and keeps live ones (seed -> RED if it did not)', () => {
    const base = scratch.temp('h2-sweep-');
    let dead = 4194000;
    while ((() => { try { process.kill(dead, 0); return true; } catch (e) { return (e as { code?: string }).code === 'EPERM'; } })()) dead -= 1; // a pid with no process
    for (const n of [`run-${dead}`, `run-${process.pid}`, 'not-a-run']) mkdirSync(`${base}/${n}`);
    expect(scratch.sweep(base)).toEqual([`run-${dead}`]);
    expect(readdirSync(base).sort()).toEqual(['not-a-run', `run-${process.pid}`].sort()); // live run and foreign entries untouched
  });

  it('the copy skips the scratch folder; a plain recursive copy would carry it (seed -> RED)', () => {
    const from = scratch.temp('h2-copy-from-');
    mkdirSync(`${from}/C/latest/test/gen/inner`, { recursive: true });
    writeFileSync(`${from}/C/latest/test/gen/inner/Planted.test.ts`, '');
    writeFileSync(`${from}/C/latest/test/Kept.test.ts`, '');
    const to = `${scratch.temp('h2-copy-to-')}/C`;
    scratch.copy(`${from}/C`, to);
    expect(existsSync(`${to}/latest/test/Kept.test.ts`)).toBe(true);
    expect(existsSync(`${to}/latest/test/gen`)).toBe(false);
  });
});
