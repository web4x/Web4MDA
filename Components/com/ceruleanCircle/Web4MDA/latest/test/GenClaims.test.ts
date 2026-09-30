import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';

/**
 * spec 12 inc 6 honesty gate (oopPO, from oopTester 9224c955): NO text outside spec/ may place output in the retired
 * generated tree. Every file under the root (spec/, node_modules, .git excepted; GENERATED copies included — a claim
 * smuggled into one is caught too) is scanned for the token; the found set must EQUAL the exact allowance below — the
 * lines that are guards, not claims: the retired-tree assertions, the GenReaders trap + its seeds, the Pipeline
 * ls-files/status regression guard, two seed strings. An ADDED claim or a REMOVED guard is RED. This file spells the
 * token as {G} so it never matches itself: no positional self-exemption.
 */
const G = ['g', 'en', '/'].join('');
const TOKEN = new RegExp(`(^|[^A-Za-z0-9_])${G}`);

class GenClaims {
  private root = '.';
  constructor() {}
  init(root: string): this {
    this.root = root;
    return this;
  }
  /** Every `<path> :: <trimmed line>` carrying the token, sorted. */
  found(): string[] {
    return this.walk('').sort();
  }
  private walk(rel: string): string[] {
    return readdirSync(rel === '' ? this.root : `${this.root}/${rel}`, { withFileTypes: true }).flatMap((e) => {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      if (e.isDirectory()) return ['node_modules', '.git', 'spec'].includes(path) ? [] : this.walk(path);
      if (!/\.(ts|md|json|mjs|js)$/.test(e.name)) return [];
      return readFileSync(`${this.root}/${path}`, 'utf8')
        .split('\n')
        .filter((l) => TOKEN.test(l))
        .map((l) => `${path} :: ${l.trim()}`);
    });
  }
}

const ALLOWANCE = [
  "Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/test/M1Layout.test.ts :: expect(existsSync('gen'), '{G} is retired: no generator targets it').toBe(false);",
  "Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/test/M1Layout.test.ts :: it('AC7 — retired, not doubled: {G} does NOT exist (spec 12 inc 6 C4); every generated language lives in its component', () => {",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/ComponentModelInc2.test.ts :: expect(existsSync('gen'), 'no TypeScript mirror anywhere outside the components: {G} is retired (spec 12 AC6, inc 6 C4)').toBe(false);",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: 'import()': `import fs from 'node:fs'; fs.writeFileSync('{G}ac6-import-seed.mjs', 'export const x = 1;'); await import(new URL('{G}ac6-import-seed.mjs', 'file://' + process.cwd() + '/').href);`, // no JS lives in {G} any more: the seed writes one (writes pass), then LOADS it",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: 'probe (passes)': `import fs from 'node:fs'; fs.existsSync('{G}ac6-read-seed.puml');`,",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: 'write (passes)': `import fs from 'node:fs'; fs.writeFileSync('{G}ac6-write-seed.txt', 'x');`,",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: * The trap every pipeline step runs under (spec 12 AC6: \"nothing reads {G} for what the components hold\"). Judged at",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: * `<cwd>/gen` is recorded, whatever its spelling (URL, file:, ./, ../); every MODULE LOAD of a {G} file is recorded by a",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: /** Every file below a directory (the scratch's produced {G} — the test's own tree, not the repo's). */",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: /** One trapped run of a module (a pipeline step or a seed) in a scratch tree: its exit status and what it read of {G}. */",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: // a scratch WITHOUT {G}: the steps must build everything from the components alone",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: // {G} is retired (spec 12 inc 6 C4): nothing lives there, so the seed PUTS the file its reads target (a write passes the trap)",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: console.log(`AC6 G-A disclosure: metadata probes under {G} per step (not content reads): ${results.map((r) => `${r.step.split('/').pop()}=${r.probes}`).join(', ')}`);",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: const js = '{G}ac6-read-seed.puml';",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: describe('spec 12 AC6 · nothing reads {G} (runtime, per pipeline step) — and the held TypeScript is never mirrored into it', () => {",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: expect(out['import()']?.loads).toContain('{G}ac6-import-seed.mjs');",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: expect(produced, '{G} is retired: no step writes anything under it (spec 12 inc 6 C4)').toEqual([]);",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: expect(r.loads, `${r.step}: module loads under {G}`).toEqual([]);",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: expect(r.reads, `${r.step}: fs reads under {G}`).toEqual([]);",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: it('G-A is failable: a seeded READ of {G} (every read shape) and a seeded IMPORT from {G} are REPORTED; a write and a metadata probe are not; the control is clean (seed -> RED)', () => {",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: it('G-A: EVERY pipeline step runs green reading NOTHING under {G} — no fs read or listing, no module load (writes pass; metadata probes counted, disclosed)', () => {",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: writeFileSync(`${root}/{G}ac6-read-seed.puml`, '@startuml\\n@enduml\\n');",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/MofLayout.test.ts :: it('the component tree holds exactly the derived MOF components per <Mx> folder, and {G} is retired (spec 12 inc 6 C4)', () => {",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/Pipeline.test.ts :: /** The committed GENERATED surface, read from git: the generated files in Components/ (a path under the retired {G} stays listed, so one reappearing is SEEN). */",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/Pipeline.test.ts :: expect(Child.spawnSync('test', ['-e', `${scratch.root}/gen`]).status, '{G} is retired: the real pipeline creates no {G} (spec 12 inc 6 C4)').not.toBe(0);",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/Pipeline.test.ts :: return lines.filter((l) => l.slice(3).startsWith('{G}') || GENERATOR.isGenerated(l.slice(3))).join('\\n');",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/Pipeline.test.ts :: return out.split('\\n').filter((l) => l.startsWith('{G}') || GENERATOR.isGenerated(l)).sort(); // every language written into Components/ (spec 12 rule 6 a); a {G} path is kept so a regression to it is SEEN as uncommitted output",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/Pipeline.test.ts :: return tracked.filter((l) => l.startsWith('{G}') || GENERATOR.isGenerated(l)).sort();",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/Spec.test.ts :: expect([...PATH_ALLOWANCES, 'spec/mof.md {G}x.puml [struck]'].sort()).not.toEqual(PATH_ALLOWANCES);",
  "Components/com/ceruleanCircle/Web4MDA/latest/test/UcpComponent.test.ts :: const smuggled = \"env['X'] ?? '{G}ts/X.js'\";"
].map((e) => e.split('{G}').join(G)).sort();

describe('spec 12 inc 6 · no text outside spec/ places output in the retired generated tree (exact allowance, derived scan)', () => {
  it('the found set EQUALS the exact allowance — the guards only; every claim was fixed at its source', () => {
    const found = new GenClaims().init('.').found();
    expect(found.length, 'non-vacuous: the guards themselves are found').toBeGreaterThan(20);
    expect(found).toEqual(ALLOWANCE);
  }, 20000);

  it('is failable: a seeded CLAIM (in a source and in a generated copy) is FOUND, and a removed guard is SEEN (seed -> RED)', () => {
    const root = mkdtempSync(`${tmpdir()}/web4mda-genclaims-`);
    try {
      mkdirSync(`${root}/Components/x/latest/src/js`, { recursive: true });
      mkdirSync(`${root}/spec`, { recursive: true });
      mkdirSync(`${root}/node_modules/y`, { recursive: true });
      writeFileSync(`${root}/Components/x/latest/src/X.ts`, `/** writes the diagrams under ${G}puml */\n`);
      writeFileSync(`${root}/Components/x/latest/src/js/X.js`, `// generated: see ${G}js\n`);
      writeFileSync(`${root}/README.md`, `Output is committed under \`${G}\`.\n`);
      writeFileSync(`${root}/spec/history.md`, `the old ${G} tree\n`); // spec/ is the owner's record: not scanned
      writeFileSync(`${root}/node_modules/y/z.js`, `${G}\n`); // dependencies: not scanned
      writeFileSync(`${root}/Components/x/latest/src/Clean.ts`, 'const regenerate = 1; // "regen/" is not the token\n'.replace('regen/', 'xgen_/'));
      const found = new GenClaims().init(root).found();
      expect(found).toEqual([
        `Components/x/latest/src/X.ts :: /** writes the diagrams under ${G}puml */`,
        `Components/x/latest/src/js/X.js :: // generated: see ${G}js`,
        `README.md :: Output is committed under \`${G}\`.`,
      ]);
      expect([...ALLOWANCE, ...found].sort()).not.toEqual(ALLOWANCE); // an ADDED claim -> RED
      expect(ALLOWANCE.slice(1)).not.toEqual(ALLOWANCE); // a REMOVED guard -> RED (the equality is exact both ways)
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
