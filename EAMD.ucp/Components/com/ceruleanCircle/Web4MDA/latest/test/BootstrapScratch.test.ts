import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir as osTemp } from 'node:os';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { Scratch } from './Scratch.js';

/**
 * The places that MUST spell the scratch path themselves because they precede or sit outside the class that owns it
 * (M1Catalog.scratchFolder / scratchTmp / scratchAlias): the bootstrap (stage 0), .gitignore and tsconfig.test.json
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
    return lines.includes(`**/latest/${this.catalog.scratchFolder}/`) && lines.includes(`/${this.catalog.scratchAlias}`);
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
    expect(catalog.scratchAlias).toBe('.tmp');
    expect(scratch.home).toBe(`${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/${catalog.scratchFolder}/`);
    const t = scratch.temp('h2-probe-');
    expect(t.startsWith(`${process.cwd()}/${catalog.scratchAlias}/`) && t.startsWith(`${scratch.tmp}/h2-probe-`)).toBe(true); // addressed through the short alias, inside this run's folder…
    expect(realpathSync(t).startsWith(scratch.home)).toBe(true); // …physically inside the ONE scratch root
    expect(existsSync(t)).toBe(true);
  });

  it('TMPDIR BY CONSTRUCTION: this worker has its RUN folder under the SHORT in-repo alias as OS tmpdir; the alias resolves into the scratch tmp', () => {
    expect(process.env.TMPDIR).toBe(scratch.tmp);
    expect(osTemp()).toMatch(new RegExp(`^${process.cwd()}/\\${catalog.scratchAlias}/run-\\d+$`)); // Scratch.run (globalSetup): the run's own folder
    const alias = `${process.cwd()}/${catalog.scratchAlias}`;
    expect(lstatSync(alias).isSymbolicLink()).toBe(true);
    expect(realpathSync(alias)).toBe(target);
    expect(realpathSync(osTemp()).startsWith(`${target}/run-`)).toBe(true);
    expect(`${osTemp()}/tsx-0/4194304.pipe`.length, 'a unix socket path must fit sun_path (108 bytes incl. NUL)').toBeLessThan(108);
    expect(`${target}/tsx-0/4194304.pipe`.length, 'why the alias exists: the real path does NOT fit').toBeGreaterThan(107);
  });

  it('every MIRROR of the path equals the derived one: bootstrap TMPDIR target + alias, .gitignore (folder + alias), tsconfig.test.json exclude', () => {
    expect(mirrors.bootstrapNamed('scratchTmp')).toBe(target);
    expect(mirrors.bootstrapNamed('scratchAlias')).toBe(`${process.cwd()}/${catalog.scratchAlias}`);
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
    expect(mirrors.bootstrapNamed('scratchAlias', boot.replace("new URL('.tmp', root)", "new URL('.scratch', root)"))).not.toBe(`${process.cwd()}/${catalog.scratchAlias}`);
    expect(mirrors.bootstrapNamed('scratchTmp', boot.replace(/const scratchTmp = .*\n/, ''))).toBe(''); // naming NO path is RED too
    const ignore = readFileSync('.gitignore', 'utf8');
    expect(mirrors.gitignored(ignore.replace('**/latest/test/gen/\n', ''))).toBe(false);
    expect(mirrors.gitignored(ignore.replace('/.tmp\n', ''))).toBe(false);
    const ts = readFileSync('tsconfig.test.json', 'utf8');
    expect(mirrors.typecheckExcluded(ts.replace(',\n    "EAMD.ucp/Components/**/latest/test/gen/**"', ''))).toBe(false);
  });

  it('isScratch: exactly the folder or the alias (a descending walker prunes there), never a look-alike, never a path INSIDE a scratch copy', () => {
    for (const p of [scratch.home, 'a/b/latest/test/gen', 'a/b/latest/test/gen/', 'a\\latest\\test\\gen', `${scratch.home}x/EAMD.ucp/Components/c/latest/test/gen`, `${process.cwd()}/.tmp`, 'repo/.tmp/'])
      expect(catalog.isScratch(p), p).toBe(true);
    for (const p of ['a/latest/test/genx', 'a/latest/test/gen.ts', 'a/latest/testgen', 'a/test/gen', 'a/latest/src/gen', `${scratch.home}x/EAMD.ucp/Components/c/latest/model`, `${scratch.home}tmp`, 'repo/.tmpx', 'repo/x.tmp'])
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
