import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { relative } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

/**
 * One `tsc --noEmit --listFiles` run over a tsconfig: its exit status, its named errors, and the source files it
 * actually compiled. vitest transpiles WITHOUT types, so without this nothing checks src/ types (measured: a real
 * TS2322 in src/ left the whole suite green). Spec rule 1: package.json keeps exactly start + test — the check lives
 * in a test, never a third npm script.
 */
class TypeCheck {
  private exitStatus = -1;
  private output = '';

  constructor() {}

  init(tsconfig: string): this {
    try {
      this.output = execFileSync('node_modules/.bin/tsc', ['--noEmit', '--listFiles', '-p', tsconfig], { encoding: 'utf8', stdio: 'pipe' });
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

  /** The src/**\/*.ts files under `root` that tsc compiled (declaration files excluded), relative to `root` — the proof the run was not vacuous. */
  compiled(root: string): string[] {
    return this.output
      .split('\n')
      .filter((l) => l.startsWith(`${root}/src/`) && l.endsWith('.ts') && !l.endsWith('.d.ts'))
      .map((l) => relative(root, l))
      .sort();
  }
}

/** Every .ts file under a directory, relative to it — DERIVED from disk, never a hand list. */
class SourceFiles {
  private files: string[] = [];

  constructor() {}

  init(root: string): this {
    this.files = (readdirSync(root, { recursive: true }) as string[])
      .filter((f) => f.endsWith('.ts'))
      .map((f) => `src/${f}`)
      .sort();
    return this;
  }

  get all(): string[] {
    return this.files;
  }
}

describe('src/ is TYPE-CHECKED — tsc --noEmit over the real tsconfig (oopTester, oopPO queue 2026-09-29 #1)', () => {
  const scratch = mkdtempSync(`${tmpdir()}/w4mda-src-tsc-`);
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));

  it('the real src/ compiles with ZERO type errors, and tsc compiled EVERY src/**/*.ts on disk (non-vacuous)', () => {
    const check = new TypeCheck().init('tsconfig.json');
    expect(check.errors).toEqual([]);
    expect(check.status).toBe(0);
    const onDisk = new SourceFiles().init('src').all;
    expect(onDisk.length).toBeGreaterThan(0);
    expect(check.compiled(process.cwd())).toEqual(onDisk);
  });

  it('is failable through the SAME guard: a type error seeded into a copy of real src/ is RED and NAMED; restored, GREEN', () => {
    cpSync('src', `${scratch}/src`, { recursive: true });
    writeFileSync(`${scratch}/package.json`, '{ "type": "module" }');
    writeFileSync(
      `${scratch}/tsconfig.json`,
      JSON.stringify({
        extends: `${process.cwd()}/tsconfig.json`,
        compilerOptions: {
          rootDir: `${scratch}/src`,
          noEmit: true,
          declaration: false,
          declarationMap: false,
          sourceMap: false,
          typeRoots: [`${process.cwd()}/node_modules/@types`],
        },
        include: [`${scratch}/src/**/*.ts`],
      }),
    );
    const target = `${scratch}/src/MOF/M2/M2PlantUmlClass.ts`;
    const original = readFileSync(target, 'utf8');

    const clean = new TypeCheck().init(`${scratch}/tsconfig.json`);
    expect(clean.errors, 'the copy compiles clean first — a RED below is the seed, never the harness').toEqual([]);
    expect(clean.compiled(scratch)).toEqual(new SourceFiles().init('src').all);

    const seeded = original.replace("    return 'puml';", "    const seedTypeError: number = 'seed-not-a-number';\n    return 'puml';");
    expect(seeded, 'the seed must actually land in the real file content').not.toBe(original);
    writeFileSync(target, seeded);
    const red = new TypeCheck().init(`${scratch}/tsconfig.json`);
    expect(red.status).not.toBe(0);
    expect(red.errors.some((l) => l.includes('src/MOF/M2/M2PlantUmlClass.ts') && l.includes('TS2322'))).toBe(true);

    writeFileSync(target, original);
    const restored = new TypeCheck().init(`${scratch}/tsconfig.json`);
    expect(restored.errors).toEqual([]);
    expect(restored.status).toBe(0);
  });
});
