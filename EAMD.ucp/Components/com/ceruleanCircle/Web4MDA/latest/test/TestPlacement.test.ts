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
  private classes: Map<string, Set<string>> = new Map();

  constructor() {}

  init(): this {
    for (const file of this.walk(PACKAGE)) this.addClass(file);
    return this;
  }

  /** A virtual file (repo-relative path → text): a test, or a `src/` class file — the failability arms never write the served tree. */
  seed(path: string, text: string): this {
    this.seeds.set(normalize(path), text);
    this.addClass(normalize(path));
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

  /**
   * The component folder a test BELONGS in, derived from the unit. A DECLARED subject is a claim and is verified like one
   * (oopTester H5m verdict, R1): the test must reach the class's `src/` (an import, or a module path a child script loads)
   * AND use the class in code (not in a comment) — else the placement is RED, never trusted.
   */
  homeOf(file: string): string {
    const text = this.read(file);
    const declared = /^\/\/ test-subject: (\w+)/m.exec(text)?.[1];
    const stem = (file.split('/').pop() ?? '').replace(/\.test\.ts$/, '');
    const named = declared ?? [...this.classes.keys()].filter((c) => stem.startsWith(c)).sort((a, b) => b.length - a.length)[0];
    if (named === undefined) return PACKAGE;
    const owners = [...(this.classes.get(named) ?? [])];
    if (owners.length > 1) return `<class '${named}' is declared in ${owners.length} components — not unique>`;
    const owner = owners[0];
    if (owner === undefined) return declared === undefined ? PACKAGE : `<no class '${declared}' in any src/>`;
    const reached = this.reaches(file, named, owner);
    if (declared !== undefined) return reached && this.uses(file, named) ? owner : `<declared subject '${declared}' is not imported AND used>`;
    return owner !== PACKAGE && reached ? owner : PACKAGE;
  }

  /** Tests not sitting in their home — must be empty. */
  get misplaced(): string[] {
    return this.tests.filter((t) => this.homeOf(t) !== this.componentOf(t)).map((t) => `${t} -> ${this.homeOf(t)}`);
  }

  /** Class names held by MORE than one component's `src/` — must be empty (a name would resolve first-wins). */
  get duplicates(): string[] {
    return [...this.classes.entries()].filter(([, owners]) => owners.size > 1).map(([name, owners]) => `${name}: ${[...owners].sort().join(', ')}`);
  }

  /** Components with a `src/` and no test, relative to the package (H5m gate c). */
  get untested(): string[] {
    const covered = new Set(this.tests.map((t) => this.componentOf(t)));
    const components = new Set([...this.classes.values()].flatMap((owners) => [...owners]));
    return [...components].filter((c) => !covered.has(c)).map((c) => (c === PACKAGE ? '.' : c.slice(PACKAGE.length + 1))).sort();
  }

  /** Does the test reach the class's `src/` — a relative import resolving into it, or a module path (.js / .ts) to the class file a child script loads? */
  private reaches(file: string, name: string, owner: string): boolean {
    const text = this.read(file);
    const specifiers = [...text.matchAll(/(?:from|import\()\s*'(\.[^']+)'/g)].map((m) => relative('.', normalize(`${dirname(file)}/${m[1] ?? ''}`)));
    return specifiers.some((p) => p.startsWith(`${owner}/latest/src/`)) || new RegExp(`/latest/src/ts/[^'"\`]*/${name}\\.(js|ts)\\b`).test(text);
  }

  /** Is the class USED in code — outside import lines and comments? */
  private uses(file: string, name: string): boolean {
    const code = this.read(file)
      .split('\n')
      .filter((l) => !/^\s*(import |\/\/|\/?\*)/.test(l))
      .map((l) => l.replace(/\/\/.*$/, ''));
    return code.some((l) => new RegExp(`\\b${name}\\b`).test(l));
  }

  /** Register a `src/` class file (file = class) under its component. */
  private addClass(file: string): void {
    const m = /^(.*?)\/latest\/src\/ts\/.*\/(\w+)\.ts$/.exec(file);
    if (m === null) return;
    const owners = this.classes.get(m[2] ?? '') ?? new Set();
    owners.add(m[1] ?? '');
    this.classes.set(m[2] ?? '', owners);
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

/**
 * H5m gate (c) RATCHET (oopPO, from oopTester's verdict: a PRINTED list is invisible to agents): the components with a
 * `src/` and no test, relative to the package. A NEW untested component is RED; CLOSING a gap is RED too until this
 * baseline is lowered in the same diff — the debt can only shrink, and every change to it is reviewed.
 */
const UNTESTED_BASELINE = [
  'Ior/InternetProfile',
  'Ior/ObjectKey',
  'Ior/RepositoryId',
  'MOF/M2/M2AbstractAttribute',
  'MOF/M2/M2AbstractCollection',
  'MOF/M2/M2ES2020Attribute',
  'MOF/M2/M2MermaidAttribute',
  'MOF/M2/M2PlantUmlAttribute',
  'MOF/M2/M2ThinglishTypescriptClass',
  'MOF/M2/M2TypescriptAttribute',
  'MOF/M3',
  'MOF/M3/M3Method',
  'NpmDependency',
];

describe('H5m — every test lives in the component it tests (plan 2026-10-06, gates a + c)', () => {
  it('gate (a): EVERY test sits in its derived home component; no class name is held by two components', () => {
    const placement = new TestPlacement().init();
    expect(placement.tests.length).toBeGreaterThan(90); // derived from the tree; this only stops a vacuous pass
    expect(placement.misplaced).toEqual([]);
    expect(placement.duplicates).toEqual([]);
    expect(placement.tests.some((t) => placement.componentOf(t) !== PACKAGE)).toBe(true); // component test folders exist and were checked
  });

  it('gate (a) is failable: a misplaced test, a name-only test, and a declared non-class are each RED (seed -> RED)', () => {
    const graph = `${PACKAGE}/MOF/M1/M1Graph`;
    const placement = new TestPlacement()
      .init()
      // a test named for M1Layout and importing its src, but sitting in the package folder
      .seed(`${PACKAGE}/latest/test/M1LayoutSeeded.test.ts`, "import { M1Layout } from '../../MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';\nnew M1Layout();\n")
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

  it('a DECLARED subject is verified, never trusted: it must be imported AND used in code — a false declaration is RED (the M2OoshSha1 defect)', () => {
    const layout = `${PACKAGE}/MOF/M1/M1Layout`;
    const src = "import { M1Layout } from '../src/ts/EAM/layer2/M1Layout.js';\n";
    const placement = new TestPlacement()
      .init()
      .seed(`${layout}/latest/test/DeclaredNotImported.test.ts`, "// test-subject: M1Layout\nimport { describe } from 'vitest';\n")
      .seed(`${layout}/latest/test/DeclaredOnlyInAComment.test.ts`, `// test-subject: M1Layout\n${src}// M1Layout is only mentioned here\n`)
      .seed(`${layout}/latest/test/DeclaredTrue.test.ts`, `// test-subject: M1Layout\n${src}const layout = new M1Layout();\n`);
    expect(placement.homeOf(`${layout}/latest/test/DeclaredNotImported.test.ts`)).toBe("<declared subject 'M1Layout' is not imported AND used>");
    expect(placement.homeOf(`${layout}/latest/test/DeclaredOnlyInAComment.test.ts`)).toBe("<declared subject 'M1Layout' is not imported AND used>");
    expect(placement.homeOf(`${layout}/latest/test/DeclaredTrue.test.ts`)).toBe(layout); // GREEN direction
    // the module-path form a child-process script uses (MirrorDisk, M1GraphNoSourceRead) counts as reaching the src
    const script = new TestPlacement().init().seed(`${layout}/latest/test/DeclaredByScript.test.ts`, "// test-subject: M1Layout\nconst child = `await import('../../MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js')`;\nconst use = 'M1Layout';\nM1Layout;\n");
    expect(script.homeOf(`${layout}/latest/test/DeclaredByScript.test.ts`)).toBe(layout);
  });

  it('a class name held by TWO components is RED — never resolved first-wins (seed -> RED)', () => {
    const placement = new TestPlacement().init().seed(`${PACKAGE}/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Layout.ts`, 'export class M1Layout {}\n');
    expect(placement.duplicates).toEqual([`M1Layout: ${PACKAGE}/MOF/M1/M1Graph, ${PACKAGE}/MOF/M1/M1Layout`]);
    expect(placement.homeOf(`${PACKAGE}/MOF/M1/M1Layout/latest/test/M1Layout.test.ts`)).toBe("<class 'M1Layout' is declared in 2 components — not unique>");
  });

  it('gate (c) RATCHET: the components with src/ but no test EQUAL the baseline — a new gap is RED, a closed gap forces lowering it', () => {
    const untested = new TestPlacement().init().untested;
    console.info(`H5m gate (c) — ${untested.length} component(s) with src/ but no test:\n  ${untested.join('\n  ')}`);
    expect(untested).toEqual(UNTESTED_BASELINE);
    // failable both ways: a NEW component with src and no test grows the list; a test for a baseline component shrinks it
    const grown = new TestPlacement().init().seed(`${PACKAGE}/Seeded/latest/src/ts/EAM/layer2/Seeded.ts`, 'export class Seeded {}\n').untested;
    expect(grown).toEqual([...UNTESTED_BASELINE, 'Seeded'].sort());
    const closed = new TestPlacement()
      .init()
      .seed(`${PACKAGE}/NpmDependency/latest/test/NpmDependency.test.ts`, "import { NpmDependency } from '../src/ts/EAM/layer2/NpmDependency.js';\nnew NpmDependency();\n").untested;
    expect(closed).toEqual(UNTESTED_BASELINE.filter((c) => c !== 'NpmDependency'));
  });
});
