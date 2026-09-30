import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import { TestFolder } from './TestFolder.js';

/** oopTester's seeds, byte for byte (ac4b-regate2.sh): a free function + a constructor-parameter class, no model. */
const SRC = 'export function helperFreeFunction(x: number): number {\n  return x * 2;\n}\n\nexport class Helper {\n  constructor(public a: number) {}\n}\n';
const PROBE = 'export function helperFreeFunction(x: number): number {\n  return x * 2;\n}\n\nexport class Helper {\n  constructor(public a: number) {}\n\n  static start(): void {}\n}\n\nHelper.start();\n';
const IMPORTER = "import { describe, expect, it } from 'vitest';\nimport { Helper } from './Helper.js';\n\ndescribe('importer', () => {\n  it('uses Helper', () => {\n    expect(new Helper(1).a).toBe(1);\n  });\n});\n";
const W = 'Components/com/ceruleanCircle/Web4MDA';
const T = `${W}/NodeJSFile/latest/test`;

describe('AC4b R1 closed — a latest/test/ folder holds ONLY tests + DECLARED machinery (never inferred from usage)', () => {
  it('GREEN on the real tree: the machinery present EQUALS the declared set — nothing undeclared, nothing declared-but-missing; printed', () => {
    const folder = new TestFolder().init();
    process.stdout.write(`TestFolder: ${folder.tests.length} tests, ${folder.machinery.length} machinery (declared ${folder.declared.length}):\n  ${folder.machinery.join('\n  ')}\n`); // PRINTED into the run log
    expect(folder.undeclared).toEqual([]);
    expect(folder.missing).toEqual([]);
    expect(folder.machinery).toEqual([...folder.declared].sort());
    expect(folder.tests.length).toBeGreaterThan(50); // the walk found the tests (non-vacuous)
  });

  it('DECLARED ARM — every one of oopTester\'s 746c6d5 evasions is RED: plain (S0b), imported by a test (S1b/S1c), named in a comment (S2b), inside a fixture glob (S3b), probe-shaped (S4b)', () => {
    const cases: Array<[string, TestFolder, string]> = [
      ['S0b', new TestFolder().init().seed(`${T}/Helper.ts`, SRC), `${T}/Helper.ts`],
      ['S1b', new TestFolder().init().seed(`${T}/Helper.ts`, SRC).seed(`${T}/Importer.test.ts`, IMPORTER), `${T}/Helper.ts`],
      ['S2b', new TestFolder().init().seed(`${T}/Helper.ts`, SRC).seed(`${T}/NodeJSFile.test.ts`, `\n// see '${T}/Helper.ts'\n`), `${T}/Helper.ts`],
      ['S3b', new TestFolder().init().seed(`${W}/latest/test/fixtures/budget/Helper.fixture.ts`, SRC), `${W}/latest/test/fixtures/budget/Helper.fixture.ts`],
      ['S4b', new TestFolder().init().seed(`${T}/Helper.ts`, PROBE), `${T}/Helper.ts`],
    ];
    for (const [name, folder, seeded] of cases) expect(folder.undeclared, name).toEqual([seeded]);
  });

  it('MISSING ARM — a declared file that is absent is RED (a stale declaration can never later cover a new file of that name unseen)', () => {
    const root = mkdtempSync(`${tmpdir()}/web4mda-testfolder-`);
    try {
      const t = `${root}/com/ceruleanCircle/Web4MDA/latest/test`;
      mkdirSync(t, { recursive: true });
      writeFileSync(`${t}/Source.ts`, '');
      writeFileSync(`${t}/Source.test.ts`, '');
      const folder = new TestFolder().init(root);
      expect(folder.undeclared).toEqual([]);
      expect(folder.missing).toEqual(folder.declared.filter((f) => f !== `${t}/Source.ts`));
      expect(folder.missing.length).toBe(folder.declared.length - 1);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
