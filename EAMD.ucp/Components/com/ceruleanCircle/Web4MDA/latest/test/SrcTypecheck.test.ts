// vitest-solo: spawns npm/node/tsc/tsx child processes — a CPU contention source AND victim (oopTester timeout-class-c41c2a8)
import { Child } from './Child.js';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { relative } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { Scratch } from './Scratch.js';

/** What the pipeline GENERATES — never counted as a hand-written source. */
const GENERATOR = new M1Catalog().init();

/**
 * One `tsc --noEmit --listFiles` run over a tsconfig: its exit status, its named errors, and the source files it
 * actually compiled. vitest transpiles WITHOUT types, so without this nothing checks types (measured: a real TS2322
 * in src/ left the whole suite green; two TS5097 in test/ went unseen for a day). Spec rule 1: package.json keeps
 * exactly start + test — the check lives in a test, never a third npm script.
 */
class TypeCheck {
  private exitStatus = -1;
  private output = '';

  constructor() {}

  init(tsconfig: string): this {
    try {
      this.output = Child.execFileSync('node_modules/.bin/tsc', ['--noEmit', '--listFiles', '-p', tsconfig], { encoding: 'utf8', stdio: 'pipe' });
      this.exitStatus = 0;
    } catch (e) {
      const failed = e as { status?: number | null; stdout?: string };
      this.exitStatus = failed.status ?? -1;
      this.output = failed.stdout ?? '';
    }
    return this;
  }

  get status(): number {
    return this.exitStatus;
  }

  get errors(): string[] {
    return this.output.split('\n').filter((l) => /error TS\d+/.test(l));
  }

  /** The `<dir>/**\/*.ts` files under `root` that tsc compiled (declaration files excluded), relative to `root` — the proof the run was not vacuous. */
  compiled(root: string, dir: string, part: 'src' | 'test' | '' = ''): string[] {
    return this.output
      .split('\n')
      .filter((l) => l.startsWith(`${root}/${dir}/`) && l.endsWith('.ts') && !l.endsWith('.d.ts'))
      .map((l) => relative(root, l))
      .filter((l) => l.includes(`/latest/${part}`)) // judged RELATIVE to root: a mirror root may itself live in latest/test/gen (the scratch law)
      .sort();
  }
}

/** Every .ts file under a directory, as `<dir>/…` — DERIVED from disk, never a hand list. */
class SourceFiles {
  private files: string[] = [];

  constructor() {}

  init(dir: string, part: 'src' | 'test' | '' = ''): this {
    this.files = new Scratch()
      .list(dir) // H3: never descends into a scratch folder
      .filter((f) => f.endsWith('.ts') && `/${f}`.includes(`/latest/${part}`)) // AC4b: src and test live side by side in each <Component>/latest/
      .filter((f) => !GENERATOR.isGenerated(`/${f}/`)) // spec 12 rule 6 (a): generated thinglish.ts is output — tsconfig excludes it (type-checked by M2ThinglishClass's own gate); the trailing / also drops the DIRECTORY named thinglish.ts (readdirSync recursive lists it and it ends in .ts)
      .map((f) => `${dir}/${f}`)
      .sort();
    return this;
  }

  get all(): string[] {
    return this.files;
  }
}

/** A tsconfig that extends the REAL one but covers src/ AND test/ under `root` (tests live outside the real rootDir: src). */
class WholeTreeConfig {
  private path = '';

  constructor() {}

  init(root: string, at: string): this {
    this.path = `${at}/tsconfig.whole.json`;
    writeFileSync(
      this.path,
      JSON.stringify({
        extends: `${process.cwd()}/tsconfig.json`,
        compilerOptions: { rootDir: root, noEmit: true, declaration: false, declarationMap: false, sourceMap: false, typeRoots: [`${process.cwd()}/node_modules/@types`] },
        include: [`${root}/EAMD.ucp/Components/**/*.ts`], // AC4b: sources AND tests, both under EAMD.ucp/Components/
        exclude: [`${root}/EAMD.ucp/Components/**/latest/${new M1Catalog().scratchFolder}/**`], // the real tsconfig excludes the tests from the BUILD; this check covers them — never the scratch folder (H3: copies live there)
      }),
    );
    return this;
  }

  get file(): string {
    return this.path;
  }
}

/** A throwaway copy of real src/ + test/ that still resolves `vitest` and node types (node_modules symlinked, never written). */
class Mirror {
  private root = '';

  constructor() {}

  init(root: string): this {
    this.root = root;
    for (const d of ['EAMD.ucp/Components']) new Scratch().copy(d, `${root}/${d}`); // AC4b: the tests live inside EAMD.ucp/Components/
    cpSync('vitest.config.ts', `${root}/vitest.config.ts`);
    writeFileSync(`${root}/package.json`, '{ "type": "module" }');
    symlinkSync(`${process.cwd()}/node_modules`, `${root}/node_modules`);
    return this;
  }

  /** Replace an exact anchor in a mirrored file; returns the original so the caller can restore it. */
  seed(file: string, anchor: string, replacement: string): string {
    const original = readFileSync(`${this.root}/${file}`, 'utf8');
    const seeded = original.replace(anchor, replacement);
    expect(seeded, `the seed must actually land in ${file}`).not.toBe(original);
    writeFileSync(`${this.root}/${file}`, seeded);
    return original;
  }

  restore(file: string, original: string): void {
    writeFileSync(`${this.root}/${file}`, original);
  }
}

describe('src/ AND test/ are TYPE-CHECKED — tsc --noEmit (oopTester, oopPO queue 2026-09-29 #1, widened to test/)', () => {
  const scratch = new Scratch().at(import.meta.url).fixture('w4mda-tsc');
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));

  it('the real src/ compiles with ZERO type errors under the real tsconfig, and tsc compiled EVERY src/**/*.ts on disk (non-vacuous)', () => {
    const check = new TypeCheck().init('tsconfig.json');
    expect(check.errors).toEqual([]);
    expect(check.status).toBe(0);
    const onDisk = new SourceFiles().init('EAMD.ucp/Components', 'src').all;
    expect(onDisk.length).toBeGreaterThan(0);
    expect(check.compiled(process.cwd(), 'EAMD.ucp/Components', 'src')).toEqual(onDisk);
  });

  it('the real test/ compiles with ZERO type errors too, and tsc compiled EVERY test/**/*.ts on disk (non-vacuous)', () => {
    const at = new Scratch().at(import.meta.url).fixture('w4mda-tsc-whole');
    const check = new TypeCheck().init(new WholeTreeConfig().init(process.cwd(), at).file);
    expect(check.errors).toEqual([]);
    expect(check.status).toBe(0);
    const onDisk = new SourceFiles().init('EAMD.ucp/Components', 'test').all;
    expect(onDisk.length).toBeGreaterThan(0);
    expect(check.compiled(process.cwd(), 'EAMD.ucp/Components', 'test')).toEqual(onDisk);
  });

  it('is failable through the SAME guard: a type error seeded into a copy of real src/ OR real test/ is RED and NAMED; restored, GREEN', () => {
    const root = new Scratch().at(import.meta.url).fixture('w4mda-tsc-mirror');
    const mirror = new Mirror().init(root);
    const config = new WholeTreeConfig().init(root, root).file;

    const clean = new TypeCheck().init(config);
    expect(clean.errors, 'the copy compiles clean first — a RED below is the seed, never the harness').toEqual([]);
    expect(clean.compiled(root, 'EAMD.ucp/Components', 'test')).toEqual(new SourceFiles().init('EAMD.ucp/Components', 'test').all);

    const src = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2PlantUmlClass/latest/src/ts/EAM/layer2/M2PlantUmlClass.ts';
    const srcOriginal = mirror.seed(src, "    return 'puml';", "    const seedTypeError: number = 'seed-not-a-number';\n    return 'puml';");
    const srcRed = new TypeCheck().init(config);
    expect(srcRed.status).not.toBe(0);
    expect(srcRed.errors.some((l) => l.includes(src) && l.includes('TS2322'))).toBe(true);
    mirror.restore(src, srcOriginal);

    const test = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Model.test.ts';
    const testOriginal = mirror.seed(test, "describe('Model', () => {", "const seedTypeError: number = 'seed-not-a-number';\ndescribe('Model', () => {");
    const testRed = new TypeCheck().init(config);
    expect(testRed.status).not.toBe(0);
    expect(testRed.errors.some((l) => l.includes(test) && l.includes('TS2322'))).toBe(true);
    mirror.restore(test, testOriginal);

    const restored = new TypeCheck().init(config);
    expect(restored.errors).toEqual([]);
    expect(restored.status).toBe(0);
  }, 10000); // max 2.5s over 2 full-load runs (5 tsc runs + a mirror copy); budget = 2.5x max rounded up to 5s
});
