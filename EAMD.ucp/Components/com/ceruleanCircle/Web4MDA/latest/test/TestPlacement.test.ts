import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, normalize, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TestFolder } from './TestFolder.js';

const PACKAGE = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';

/**
 * H5m (plan 2026-10-06, Tron: "tests are not central but per component"): WHERE a test belongs, DERIVED from the unit —
 * never a hand list. Its SUBJECT is the class it declares (`// test-subject: X`) or else the class its file is named for
 * (file = class, the longest class-name prefix of the stem). It belongs in the component whose `src/` holds that class —
 * when declared, or when its imports resolve into that `src/` (a name alone never moves a file). Everything else is a
 * whole-tree test and belongs to the package, Web4MDA (rule 2).
 */
class TestPlacement {
  private seeds: Map<string, string> = new Map();
  private owners: Map<string, string> = new Map();

  constructor() {}

  init(): this {
    for (const file of this.walk(PACKAGE)) {
      const m = /^(.*?)\/latest\/src\/ts\/.*\/(\w+)\.ts$/.exec(file);
      if (m !== null && !this.owners.has(m[2] ?? '')) this.owners.set(m[2] ?? '', m[1] ?? '');
    }
    return this;
  }

  /** A virtual test file (repo-relative path → text) — the failability arms never write the served tree. */
  seed(path: string, text: string): this {
    this.seeds.set(normalize(path), text);
    return this;
  }

  /** Every test in any component's `latest/test/`, the seeds included. */
  get tests(): string[] {
    const real = new TestFolder().init().tests;
    return [...new Set([...real, ...[...this.seeds.keys()].filter((f) => f.endsWith('.test.ts'))])].sort();
  }

  /** The component folder a test sits in (the part before `/latest/test/`). */
  componentOf(file: string): string {
    return file.slice(0, file.indexOf('/latest/test/'));
  }

  /** The component folder a test BELONGS in, derived from the unit. */
  homeOf(file: string): string {
    const text = this.read(file);
    const declared = /^\/\/ test-subject: (\w+)/m.exec(text)?.[1];
    const stem = (file.split('/').pop() ?? '').replace(/\.test\.ts$/, '');
    const named = declared ?? [...this.owners.keys()].filter((c) => stem.startsWith(c)).sort((a, b) => b.length - a.length)[0];
    const owner = named === undefined ? undefined : this.owners.get(named);
    if (declared !== undefined && owner === undefined) return `<no class '${declared}' in any src/>`;
    if (owner === undefined || owner === PACKAGE) return PACKAGE;
    return declared !== undefined || this.imports(file).some((p) => p.startsWith(`${owner}/latest/src/`)) ? owner : PACKAGE;
  }

  /** Tests not sitting in their home — must be empty. */
  get misplaced(): string[] {
    return this.tests.filter((t) => this.homeOf(t) !== this.componentOf(t)).map((t) => `${t} -> ${this.homeOf(t)}`);
  }

  /** Components with a `src/` and no test — LISTED, never hidden (H5m gate c). */
  get untested(): string[] {
    const covered = new Set(this.tests.map((t) => this.componentOf(t)));
    return [...new Set(this.owners.values())].filter((c) => !covered.has(c)).sort();
  }

  /** Every relative import of a file, resolved to a repo-relative path. */
  private imports(file: string): string[] {
    const text = this.read(file);
    const specifiers = [...text.matchAll(/(?:from|import\()\s*'(\.[^']+)'/g)].map((m) => m[1] ?? '');
    return specifiers.map((s) => relative('.', normalize(`${dirname(file)}/${s}`)));
  }

  private read(file: string): string {
    return this.seeds.get(normalize(file)) ?? (existsSync(file) ? readFileSync(file, 'utf8') : '');
  }

  private walk(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const path = `${dir}/${e.name}`;
      if (e.isDirectory()) return e.name === 'node_modules' || e.name === 'test' ? [] : this.walk(path);
      return [path];
    });
  }
}

describe('H5m — every test lives in the component it tests (plan 2026-10-06, gate a + c)', () => {
  it('gate (a): EVERY test sits in its derived home component; none misplaced', () => {
    const placement = new TestPlacement().init();
    expect(placement.tests.length).toBeGreaterThan(90); // derived from the tree; this only stops a vacuous pass
    expect(placement.misplaced).toEqual([]);
    expect(placement.tests.some((t) => placement.componentOf(t) !== PACKAGE)).toBe(true); // component test folders exist and were checked
  });

  it('gate (a) is failable: a misplaced file, a name-only file, and a declared non-class are each RED (seed -> RED)', () => {
    const graph = `${PACKAGE}/MOF/M1/M1Graph`;
    const placement = new TestPlacement()
      .init()
      // a test named for M1Layout and importing its src, but sitting in the package folder
      .seed(`${PACKAGE}/latest/test/M1LayoutSeeded.test.ts`, "import { M1Layout } from '../../MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';\n")
      // a whole-tree test (names no class) smuggled into a component folder
      .seed(`${graph}/latest/test/SeededWholeTree.test.ts`, "import { describe } from 'vitest';\n")
      // a declared subject that is no class anywhere
      .seed(`${graph}/latest/test/SeededGhost.test.ts`, '// test-subject: NoSuchClass\n');
    expect([...placement.misplaced].sort()).toEqual([
      `${PACKAGE}/latest/test/M1LayoutSeeded.test.ts -> ${PACKAGE}/MOF/M1/M1Layout`,
      `${graph}/latest/test/SeededGhost.test.ts -> <no class 'NoSuchClass' in any src/>`,
      `${graph}/latest/test/SeededWholeTree.test.ts -> ${PACKAGE}`,
    ].sort());
    // GREEN direction: a NAME alone never moves a test — named for M1Layout but importing nothing from it stays whole-tree
    const nameOnly = new TestPlacement().init().seed(`${PACKAGE}/latest/test/M1LayoutNameOnly.test.ts`, "import { describe } from 'vitest';\n");
    expect(nameOnly.homeOf(`${PACKAGE}/latest/test/M1LayoutNameOnly.test.ts`)).toBe(PACKAGE);
  });

  it('gate (c): every component with src/ but no test is LISTED (coverage gaps surfaced, never hidden)', () => {
    const untested = new TestPlacement().init().untested;
    console.info(`H5m gate (c) — ${untested.length} component(s) with src/ but no test:\n  ${untested.join('\n  ')}`);
    expect(untested.every((c) => c.startsWith(`${PACKAGE}/`))).toBe(true);
    expect(untested).not.toContain(`${PACKAGE}/MOF/M1/M1Graph`); // H5m gave M1Graph its tests
  });
});
