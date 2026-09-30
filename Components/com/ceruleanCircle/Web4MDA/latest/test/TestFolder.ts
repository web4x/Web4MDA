import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { normalize } from 'node:path';

/**
 * What a `<Component>/latest/test/` folder may hold (AC4b, oopTester's R1 FAIL-OPEN closed): tests (`*.test.ts`) and the
 * test machinery DECLARED below — by PATH *and* CONTENT. Machinery is never INFERRED from usage (imports, path literals,
 * globs, entry shape — oopTester's S1b–S4b at 746c6d5), and a path declaration alone does not cover content (S5 at
 * 73c7e15: a source class APPENDED to a declared file). So each declared file is PINNED by the SHA-256 of its bytes:
 * any change — an appended class included — is RED until its pin is re-declared here, in the same reviewable diff.
 * This file pins itself like any other: its digest is taken over its text with every 64-hex pin value blanked (a pin
 * cannot contain its own hash), so every OTHER byte of it is pinned.
 * The ~17 source scans that skip `/latest/test/` therefore only ever skip tests and declared, byte-exact machinery.
 */
export class TestFolder {
  private rootDirectory = 'Components';
  private seeds: Map<string, string> = new Map();

  constructor() {}

  init(rootDirectory = 'Components'): this {
    this.rootDirectory = rootDirectory;
    return this;
  }

  /** The DECLARED test machinery: file (under Web4MDA/latest/test/) → SHA-256 of its content. The ONLY non-test files a test folder may hold. */
  get pins(): Record<string, string> {
    return {
      'CatalogOracle.ts': '7ad3d37108c17735c9075b8e896f7a1554714caeb4b997c0ad9b73ff371868e2',
      'Child.ts': 'ad76fd9a5f8f5d3237f22781496ff74671c32ed84c2c0885009d113f0602d300',
      'Generated.ts': '489e2f976533c43d40db3e79cfd9dd3c6eb58ee01e62e7665d287ac7607725c6',
      'LayoutSetup.ts': 'c505bcbd1c0ece1c81dc0ec7f90b057663bd291de23253001c52016648decd92',
      'Scratch.ts': 'b5bb7fc1b9124af51a6b16e50e9fa85dd91957398ffb450186352c3f8c79c01c',
      'Source.ts': 'cd4e6a70048e0f0976cdb2d1ab8aa11cfe92d36b37d075080b793dbdf77623a0',
      'TestFolder.ts': '78584ede2bbf622b35f673f9928eaf17ba5c66b2a677c469adf8ecfecf03a967',
      'TrackedTree.ts': 'b084f1c11a6cc521a4614683dec378d5b2041c7b06e72d28ac22633ddf2c83a1',
      'fixtures/budget/Slow.fixture.ts': '63eeb9084b1997c94f653e98ef1167b4c8356e2c783148b3f7c3c74e52aa4959',
      'fixtures/budget/vitest.budget.config.ts': 'e4deb6cebbd62c563d2db2db12fe91b029157df0f5aadf884ee9b2bf0ab4da86',
      'fixtures/oosh/greeter': '8efef6c3b0ed8a3ca1bd8cd0078a3a69576ecec87f7ac082d2a431a00dde69fe',
      'gates/GenAtomicityProbe.ts': '3b84ffa2739bc22faf781556494af984b5c0a726bb4726ab2ff08b931cae9434',
      'gates/ScratchClone.ts': '7b26cff1c1e9cdd68393ac73569e0c8ac1641db110dd20a90b55672a1e5a8a6b',
      'gates/SuiteTreeTouchProbe.ts': 'bc914328a8d9a7d29a0861beb7beb78375bc8277bd08f2bc5a799086b93f1c84',
    };
  }

  /** The declared machinery as repo-relative paths. */
  get declared(): string[] {
    return Object.keys(this.pins).map((f) => this.pathOf(f));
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

  /** Present in a test folder, neither a test nor declared — must be empty (a smuggled FILE lands here). */
  get undeclared(): string[] {
    const declared = new Set(this.declared);
    return this.machinery.filter((f) => !declared.has(f));
  }

  /** Declared but absent — must be empty (a stale declaration can never later cover a new file of that name unseen). */
  get missing(): string[] {
    const present = new Set(this.machinery);
    return this.declared.filter((f) => !present.has(f));
  }

  /** Declared and present, but not the pinned content — must be empty (smuggled CONTENT lands here). */
  get drifted(): string[] {
    const present = new Set(this.machinery);
    return Object.entries(this.pins)
      .filter(([f, pin]) => present.has(this.pathOf(f)) && this.digest(this.pathOf(f)) !== pin)
      .map(([f]) => this.pathOf(f));
  }

  /** SHA-256 of a file's content; for this declaring file, over its text with every 64-hex pin value blanked. */
  digest(path: string): string {
    const text = this.read(path);
    const pinned = path.endsWith('/latest/test/TestFolder.ts') ? text.replace(/'[0-9a-f]{64}'/g, "''") : text;
    return createHash('sha256').update(pinned).digest('hex');
  }

  private pathOf(file: string): string {
    return `${this.rootDirectory}/com/ceruleanCircle/Web4MDA/latest/test/${file}`;
  }

  private isInTestFolder(file: string): boolean {
    return /(^|\/)latest\/test\//.test(file);
  }

  private read(file: string): string {
    return this.seeds.get(normalize(file)) ?? (existsSync(file) ? readFileSync(file, 'utf8') : '');
  }

  private walk(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const path = `${dir}/${e.name}`;
      if (e.isDirectory()) return e.name === 'node_modules' ? [] : this.walk(path);
      return [path];
    });
  }
}
