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
      'latest/test/GateMetrics.ts': 'e7b02808ab59019781f2c1453504c2a8bbb618f4b424c14cc8bc28c32644b121',
      'latest/test/Generated.ts': 'e9959252c27caf497f77ef4ae856b112ecc99db4312ba892ec826b16e4041c30',
      'latest/test/Loaded.ts': '20f7a4920655c39ab142478d4b5ab11bf888f551fc58d22b65bb362767d38fb2',
      'latest/test/LayoutSetup.ts': 'c505bcbd1c0ece1c81dc0ec7f90b057663bd291de23253001c52016648decd92',
      'latest/test/PureLayout.ts': '1a6b9ef77eea72a87f13432e9c826b15ee0764c3b149d1e9c236b895220a554a',
      'latest/test/Scratch.ts': 'cfc7654c3ea84516af74ba86040d34ea4431fb97d040ba4798ed3bd347a20729',
      'latest/test/Source.ts': '42656137e7fafe2d1cf04615da461a030d80bbaed27c3b3c505e6487c95fe7cf',
      'latest/test/SlowReport.ts': '1f160ca6e53cc10e46b7c1ef4a3d60be3a04d41086172d4286736a2d44617213',
      'latest/test/StoreOutputRoots.ts': 'c40e589c300fa5d131c41fa5dcd665f0ac34a82d878d6f8f47e0a8b71a990109',
      'latest/test/TestFolder.ts': '0a1e5f4b64a6f3bd45e2a5186d925c15d624eaaf716906bfc3666d3a0ad32316',
      'latest/test/TrackedTree.ts': '9e8ddc1b6fc31862b5a52e7d757258961e9616f84b1503f6fc074627a6fffe6d',
      'latest/test/fixtures/budget/Slow.fixture.ts': 'a85e57320cb89ee62260f8d7f3d163cf2ebeae4e02f7a2ce079b747b533fcaa5',
      'latest/test/fixtures/budget/vitest.budget.config.ts': 'c28a5e4936de0191f1f68885071aa2a0742da9b71307ca6751d0d0c08334cdb6',
      'MOF/M2/M2OoshClass/latest/test/fixtures/oosh/greeter': '8efef6c3b0ed8a3ca1bd8cd0078a3a69576ecec87f7ac082d2a431a00dde69fe',
      'latest/test/gates/GarbageSweep.ts': '2ac8fc5f5c02605742688d39602e666939172ae57551d3aa96db8235c7a37bc3',
      'latest/test/gates/GenAtomicityProbe.ts': '00f4d7885010baf3e65d91d4492aa37876089f7d526480186d5a2d5c15160b84',
      'latest/test/gates/NoEscapeProbe.ts': '958dc673ec835325ca5dadf142b9c35d54cb43964609bc123c8a1da3db571123',
      'latest/test/gates/NpmTestPorcelainProbe.ts': '9e064697c1e0f684cd32c55f1015c189582e42de717ad64db1e9bcc112b0b2c0',
      'latest/test/gates/ScratchClone.ts': '24ad6839e96d350ce72b040f1198bd7b4d90fad113c46dd34d00590103ece18b',
      'latest/test/gates/SuiteTreeTouchProbe.ts': '4f680cdb2f7a7ecf89086a3e8f417f1a7412c5f7965576170557c9a1f6b79158',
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
