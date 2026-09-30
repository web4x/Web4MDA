import { describe, expect, it } from 'vitest';
import { TestFolder } from './TestFolder.js';

/** oopTester's R1 seed, byte for byte (ac4b-skipseed.sh): a free function + a constructor-parameter class, no model. */
const R1_SEED = 'export function smuggledFreeFunction(x: number): number {\n  return x * 2;\n}\n\nexport class Smuggled {\n  constructor(public a: number) {}\n}\n';
const W = 'Components/com/ceruleanCircle/Web4MDA';

describe('AC4b R1 closed BY CONSTRUCTION — a latest/test/ folder holds ONLY tests + DERIVED machinery', () => {
  it('GREEN on the real tree: no violation; the derived machinery set is printed and asserted (every non-test file in a test folder is reached from a root)', () => {
    const folder = new TestFolder().init();
    const machinery = folder.machinery;
    process.stdout.write(`TestFolder: ${folder.tests.length} tests, ${machinery.length} machinery:\n  ${machinery.join('\n  ')}\n`); // PRINTED into the run log (console.* is swallowed for passing tests)
    expect(folder.violations).toEqual([]);
    expect(folder.tests.length).toBeGreaterThan(50); // the walk found the tests (non-vacuous)
    expect(machinery).toEqual(folder.files.filter((f) => !f.endsWith('.test.ts'))); // the helper set IS the non-test content — asserted, derived
    expect(folder.configured.length).toBeGreaterThan(0); // vitest.config roots (setupFiles / globalSetup) were read
    expect(folder.probes.length).toBeGreaterThan(0); // runnable probe entries were recognised
    expect(machinery.some((f) => !f.endsWith('.ts'))).toBe(true); // a path-literal fixture (not only imports) was reached
    expect(machinery.some((f) => f.endsWith('.fixture.ts'))).toBe(true); // a glob-named fixture was reached
  });

  it('R1 ARM — oopTester\'s exact seed in a test folder is RED: in NodeJSFile/latest/test (his position), in a fixtures/ and a gates/ sub-folder', () => {
    for (const path of [`${W}/NodeJSFile/latest/test/Smuggled.ts`, `${W}/latest/test/fixtures/budget/Smuggled.ts`, `${W}/latest/test/gates/Smuggled.ts`]) {
      expect(new TestFolder().init().seed(path, R1_SEED).violations, path).toEqual([path]);
    }
  });

  it('R1 ARM — shape evasions are RED too: a *.fixture.ts-looking name outside its glob, a probe-looking file whose start() is not its last statement', () => {
    const evasions: Array<[string, string]> = [
      [`${W}/NodeJSFile/latest/test/Smuggled.fixture.ts`, R1_SEED],
      [`${W}/NodeJSFile/latest/test/Smuggled.ts`, `${R1_SEED}Smuggled.start();\nexport const x = 1;\n`],
      [`${W}/NodeJSFile/latest/test/Other.ts`, `${R1_SEED}Smuggled.start();\n`],
    ];
    for (const [path, text] of evasions) expect(new TestFolder().init().seed(path, text).violations, path).toEqual([path]);
  });

  it('the RESIDUAL is named, not hidden: a file a test IMPORTS is machinery by derivation (the test that imports it is then the reviewable act)', () => {
    const smuggled = `${W}/NodeJSFile/latest/test/Smuggled.ts`;
    const importer = `${W}/NodeJSFile/latest/test/Importer.test.ts`;
    const folder = new TestFolder().init().seed(smuggled, R1_SEED).seed(importer, "import { Smuggled } from './Smuggled.js';\n");
    expect(folder.violations).toEqual([]);
    expect(folder.machinery).toContain(smuggled);
  });
});
