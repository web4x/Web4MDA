import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { normalize } from 'node:path';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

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
  private rootDirectory = 'EAMD.ucp/Components';
  private seeds: Map<string, string> = new Map();

  constructor() {}

  init(rootDirectory = 'EAMD.ucp/Components'): this {
    this.rootDirectory = rootDirectory;
    return this;
  }

  /** The DECLARED test machinery: file (relative to the Web4MDA package root, so machinery may live in ANY component's test folder — H5m: a fixture moves with its test) → SHA-256 of its content. The ONLY non-test files a test folder may hold. */
  get pins(): Record<string, string> {
    return {
      'latest/test/CatalogOracle.ts': '7ad3d37108c17735c9075b8e896f7a1554714caeb4b997c0ad9b73ff371868e2',
      'latest/test/Child.ts': 'ad76fd9a5f8f5d3237f22781496ff74671c32ed84c2c0885009d113f0602d300',
      'latest/test/Generated.ts': 'e9959252c27caf497f77ef4ae856b112ecc99db4312ba892ec826b16e4041c30',
      'latest/test/LayoutSetup.ts': 'c505bcbd1c0ece1c81dc0ec7f90b057663bd291de23253001c52016648decd92',
      'latest/test/PureLayout.ts': '1a6b9ef77eea72a87f13432e9c826b15ee0764c3b149d1e9c236b895220a554a',
      'latest/test/Scratch.ts': '0c818d206a10275ad459aabe6dc13c6b0b891e8814d008f6ea7bc7f94c62e8dc',
      'latest/test/Source.ts': '42656137e7fafe2d1cf04615da461a030d80bbaed27c3b3c505e6487c95fe7cf',
      'latest/test/SlowReport.ts': '1f160ca6e53cc10e46b7c1ef4a3d60be3a04d41086172d4286736a2d44617213',
      'latest/test/TestFolder.ts': 'a43746f8dab1bde727d5398e51a5119443bf5fb6f2a8d0d3eef61588508ef23c',
      'latest/test/TrackedTree.ts': 'b084f1c11a6cc521a4614683dec378d5b2041c7b06e72d28ac22633ddf2c83a1',
      'latest/test/fixtures/budget/Slow.fixture.ts': 'a85e57320cb89ee62260f8d7f3d163cf2ebeae4e02f7a2ce079b747b533fcaa5',
      'latest/test/fixtures/budget/vitest.budget.config.ts': 'c28a5e4936de0191f1f68885071aa2a0742da9b71307ca6751d0d0c08334cdb6',
      'MOF/M2/M2OoshClass/latest/test/fixtures/oosh/greeter': '8efef6c3b0ed8a3ca1bd8cd0078a3a69576ecec87f7ac082d2a431a00dde69fe',
      'latest/test/gates/GarbageSweep.ts': '8579b5dbf997497fe0362930aea095cd9aeb5fbb8740b891dd0f442dbe0e8896',
      'latest/test/gates/GenAtomicityProbe.ts': '00f4d7885010baf3e65d91d4492aa37876089f7d526480186d5a2d5c15160b84',
      'latest/test/gates/NoEscapeProbe.ts': 'fd765e4f99754aee689c0dc4832c3b2fa7373868385fed5b609bd4414bb66778',
      'latest/test/gates/NpmTestPorcelainProbe.ts': 'c2abc31b95980b3afad74fdec33be695b3e852500823b91dab403366433a4267',
      'latest/test/gates/ScratchClone.ts': '63373fe0670792647db0f63eefd19425ecdbffdf492073e4bfb424863bacc417',
      'latest/test/gates/SuiteTreeTouchProbe.ts': 'a8e13191cd0b5c76f0d568006db65e8cecbad60d166002d742807d9cd97c5437',
      'latest/test/gates/WriteRecorder.cjs': 'fac9f86ff87da1dd0b80c20dce8cb206609298c98e3ca926ca5b3df7888fc659',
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
    return `${this.rootDirectory}/com/ceruleanCircle/Web4MDA/${file}`;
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
      if (e.isDirectory()) return e.name === 'node_modules' || new M1Catalog().isScratch(path) ? [] : this.walk(path); // H3: the ONE exclusion
      return [path];
    });
  }
}
