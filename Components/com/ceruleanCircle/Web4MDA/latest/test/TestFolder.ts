import { readdirSync } from 'node:fs';
import { normalize } from 'node:path';

/**
 * What a `<Component>/latest/test/` folder may hold (AC4b, oopTester's R1 FAIL-OPEN closed): tests (`*.test.ts`) and the
 * test machinery DECLARED below — nothing else, exactly. Machinery is never INFERRED from usage (imports, path literals,
 * globs, entry shape): every such heuristic is an exemption a source class can wear (oopTester's S1b–S4b re-gate at
 * 746c6d5). A declaration is an explicit, reviewable act — adding a file to a test folder that is not a test means adding
 * it HERE, in the diff. So the ~17 source scans that skip `/latest/test/` only ever skip tests and declared machinery.
 */
export class TestFolder {
  private rootDirectory = 'Components';
  private seeds: Map<string, string> = new Map();

  constructor() {}

  init(rootDirectory = 'Components'): this {
    this.rootDirectory = rootDirectory;
    return this;
  }

  /** The DECLARED test machinery, repo-relative — the ONLY non-test files any test folder may hold. */
  get declared(): string[] {
    const t = `${this.rootDirectory}/com/ceruleanCircle/Web4MDA/latest/test`;
    return [
      `${t}/CatalogOracle.ts`,
      `${t}/Generated.ts`,
      `${t}/LayoutSetup.ts`,
      `${t}/Scratch.ts`,
      `${t}/Source.ts`,
      `${t}/TestFolder.ts`,
      `${t}/TrackedTree.ts`,
      `${t}/fixtures/budget/Slow.fixture.ts`,
      `${t}/fixtures/budget/vitest.budget.config.ts`,
      `${t}/fixtures/oosh/greeter`,
      `${t}/gates/GenAtomicityProbe.ts`,
      `${t}/gates/ScratchClone.ts`,
      `${t}/gates/SuiteTreeTouchProbe.ts`,
    ];
  }

  /** A virtual file in the tree (repo-relative path → text) — the failability arms never write the served tree. */
  seed(path: string, text: string): this {
    this.seeds.set(normalize(path), text);
    return this;
  }

  /** Every file under any `latest/test/` folder, repo-relative, sorted. */
  get files(): string[] {
    const real = this.walk(this.rootDirectory).filter((f) => this.isInTestFolder(f));
    return [...new Set([...real, ...[...this.seeds.keys()].filter((f) => this.isInTestFolder(f))])].sort();
  }

  get tests(): string[] {
    return this.files.filter((f) => f.endsWith('.test.ts'));
  }

  /** The non-test files actually present — must EQUAL `declared`. */
  get machinery(): string[] {
    return this.files.filter((f) => !f.endsWith('.test.ts'));
  }

  /** Present in a test folder, neither a test nor declared — must be empty (a smuggled source file lands here). */
  get undeclared(): string[] {
    const declared = new Set(this.declared);
    return this.machinery.filter((f) => !declared.has(f));
  }

  /** Declared but absent — must be empty (a stale declaration can never cover a later file of the same name unseen). */
  get missing(): string[] {
    const present = new Set(this.machinery);
    return this.declared.filter((f) => !present.has(f));
  }

  private isInTestFolder(file: string): boolean {
    return /(^|\/)latest\/test\//.test(file);
  }

  private walk(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const path = `${dir}/${e.name}`;
      if (e.isDirectory()) return e.name === 'node_modules' ? [] : this.walk(path);
      return [path];
    });
  }
}
