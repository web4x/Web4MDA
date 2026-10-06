import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TestFolder } from './TestFolder.js';
import { Scratch } from './Scratch.js';

/** oopTester's seeds, byte for byte (ac4b-regate2.sh): a free function + a constructor-parameter class, no model. */
const SRC = 'export function helperFreeFunction(x: number): number {\n  return x * 2;\n}\n\nexport class Helper {\n  constructor(public a: number) {}\n}\n';
const PROBE = 'export function helperFreeFunction(x: number): number {\n  return x * 2;\n}\n\nexport class Helper {\n  constructor(public a: number) {}\n\n  static start(): void {}\n}\n\nHelper.start();\n';
const IMPORTER = "import { describe, expect, it } from 'vitest';\nimport { Helper } from './Helper.js';\n\ndescribe('importer', () => {\n  it('uses Helper', () => {\n    expect(new Helper(1).a).toBe(1);\n  });\n});\n";
const W = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const T = `${W}/DefaultFile/latest/test`;

describe('AC4b R1 closed — a latest/test/ folder holds ONLY tests + machinery DECLARED by PATH and CONTENT (never inferred from usage)', () => {
  it('GREEN on the real tree: the machinery present EQUALS the declared set, byte-exact — nothing undeclared, missing or drifted; printed', () => {
    const folder = new TestFolder().init();
    process.stdout.write(`TestFolder: ${folder.tests.length} tests, ${folder.machinery.length} machinery (declared ${folder.declared.length}):\n  ${folder.machinery.join('\n  ')}\n`); // PRINTED into the run log
    expect(folder.undeclared, 'UNDECLARED guard — a smuggled FILE').toEqual([]);
    expect(folder.missing, 'MISSING guard — a stale declaration').toEqual([]);
    expect(folder.drifted, 'DRIFTED guard — smuggled CONTENT in a declared file').toEqual([]);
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

  it('CONTENT ARM — S5 (oopTester 73c7e15): a source class APPENDED to a DECLARED file is RED — in a helper, a probe, a fixture, and in TestFolder.ts itself', () => {
    const t = `${W}/latest/test`;
    for (const file of [`${t}/Scratch.ts`, `${t}/gates/ScratchClone.ts`, `${t}/fixtures/budget/Slow.fixture.ts`, `${t}/TestFolder.ts`]) {
      const folder = new TestFolder().init().seed(file, `${readFileSync(file, 'utf8')}\n${SRC}`); // oopTester's S5: printf "\n$SRC" >> file
      expect(folder.drifted, file).toEqual([file]);
      expect(folder.undeclared, file).toEqual([]); // the PATH is declared — only the content pin sees it
    }
    // the self-pin blanks only 64-hex pin values: a changed pin VALUE is not drift of this file, but a wrong pin is RED for its target
    const wrongPin = new TestFolder().init().seed(`${t}/Source.ts`, `${readFileSync(`${t}/Source.ts`, 'utf8')} `);
    expect(wrongPin.drifted).toEqual([`${t}/Source.ts`]); // one trailing byte
  });

  it('MISSING ARM — a declared file that is absent is RED (a stale declaration can never later cover a new file of that name unseen)', () => {
    const root = new Scratch().at(import.meta.url).fixture('web4mda-testfolder');
    try {
      const t = `${root}/com/ceruleanCircle/Web4MDA/latest/test`;
      mkdirSync(t, { recursive: true });
      writeFileSync(`${t}/Source.ts`, '');
      writeFileSync(`${t}/Source.test.ts`, '');
      const folder = new TestFolder().init(root);
      expect(folder.undeclared, 'UNDECLARED guard — a smuggled FILE').toEqual([]);
      expect(folder.missing).toEqual(folder.declared.filter((f) => f !== `${t}/Source.ts`));
      expect(folder.missing.length).toBe(folder.declared.length - 1);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
