import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Child } from './Child.js';
import { Scratch } from './Scratch.js';

/**
 * spec 12 inc 6 honesty gate (oopPO, from oopTester 9224c955): NO text outside spec/ may place output in the retired
 * generated tree. The scanned set is DERIVED FROM GROUND TRUTH: every git-TRACKED file outside spec/ (GENERATED copies
 * included — a claim smuggled into one is caught too), decided TEXT by CONTENT (no NUL byte), never by extension — the
 * former hand-written list (ts|md|json|mjs|js) let a claim in .sh/.oosh/.env/.puml/.mmd/.yml pass unseen. Binary files
 * are SKIPPED and reported (CHECKED/SKIPPED/TOTAL, asserted). Every text file is scanned for the token; the found set must EQUAL the exact allowance below — the
 * lines that are guards, not claims: the retired-tree assertions, the GenReaders trap + its seeds, the Pipeline
 * ls-files/status regression guard, two seed strings. An ADDED claim or a REMOVED guard is RED. This file spells the
 * token as {G} so it never matches itself: no positional self-exemption.
 */
const G = ['g', 'en', '/'].join('');
/**
 * The EXACT set of tracked files (outside spec/) skipped as binary, as a LITERAL (oopPO/oopTester): a skip must be a
 * declared fact, never a re-derivation by the same predicate that produced it (that check was circular). A text file
 * that gains one NUL byte would silently leave the scan — here it becomes an UNEXPECTED skip and REDs.
 */
const EXPECTED_SKIPPED: string[] = [];
const TOKEN = new RegExp(`(^|[^A-Za-z0-9_])${G}`);
/** The ONE scratch folder (plan 2026-10-06 H2, M1Catalog.scratchFolder) is NOT the retired tree: its mentions are removed before the token test. */
const SCRATCH = `/latest/${new M1Catalog().scratchFolder}`;

class GenClaims {
  private root = '.';
  constructor() {}
  init(root: string): this {
    this.root = root;
    return this;
  }
  /** Ground truth: every git-tracked path outside spec/ (the owner's record). */
  tracked(): string[] {
    return Child.execFileSync('git', ['-C', this.root, 'ls-files', '-z'], { encoding: 'utf8', maxBuffer: Infinity }) // no buffer ceiling: the whole tracked list, whatever its size (same pattern as 74f904e27's siblings)
      .split('\0')
      .filter((p) => p !== '' && !p.startsWith('spec/'));
  }
  /** A file is TEXT by its CONTENT: no NUL byte. */
  isBinary(path: string): boolean {
    return readFileSync(`${this.root}/${path}`).includes(0);
  }
  /** CHECKED (text, scanned) / SKIPPED (binary) / TOTAL (tracked outside spec/) — and WHICH were skipped, for assertion. */
  report(): { CHECKED: number; SKIPPED: number; TOTAL: number; skipped: string[] } {
    const tracked = this.tracked();
    const skipped = tracked.filter((p) => this.isBinary(p));
    return { CHECKED: tracked.length - skipped.length, SKIPPED: skipped.length, TOTAL: tracked.length, skipped };
  }
  /** Every `<path> :: <trimmed line>` carrying the token, over every tracked TEXT file, sorted. */
  found(): string[] {
    return this.tracked()
      .filter((p) => !this.isBinary(p))
      .flatMap((p) =>
        readFileSync(`${this.root}/${p}`, 'utf8')
          .split('\n')
          .filter((l) => TOKEN.test(l.split(SCRATCH).join('')))
          .map((l) => `${p} :: ${l.trim()}`),
      )
      .sort();
  }
}

/** A scratch git repository: the failability arms run the SAME ground-truth mechanism (git ls-files), never a mock. */
class ScratchRepo {
  private root = '';
  constructor() {}
  init(): this {
    this.root = new Scratch().at(import.meta.url).fixture('web4mda-genclaims');
    Child.execFileSync('git', ['-C', this.root, 'init', '-q']);
    return this;
  }
  get path(): string {
    return this.root;
  }
  put(rel: string, content: string | Buffer): this {
    mkdirSync(`${this.root}/${rel}`.replace(/\/[^/]*$/, ''), { recursive: true });
    writeFileSync(`${this.root}/${rel}`, content);
    Child.execFileSync('git', ['-C', this.root, 'add', '--', rel]);
    return this;
  }
  drop(rel: string): this {
    Child.execFileSync('git', ['-C', this.root, 'rm', '-q', '-f', '--', rel]);
    return this;
  }
  remove(): void {
    rmSync(this.root, { recursive: true, force: true });
  }
}

const ALLOWANCE = [
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/test/M1Layout.test.ts :: expect(existsSync('gen'), '{G} is retired: no generator targets it').toBe(false);",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Layout/latest/test/M1Layout.test.ts :: it('AC7 — retired, not doubled: {G} does NOT exist (spec 12 inc 6 C4); every generated language lives in its component', () => {",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/test/ComponentModelInc2.test.ts :: expect(existsSync('gen'), 'no TypeScript mirror anywhere outside the components: {G} is retired (spec 12 AC6, inc 6 C4)').toBe(false);",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: 'import()': `import fs from 'node:fs'; fs.writeFileSync('{G}ac6-import-seed.mjs', 'export const x = 1;'); await import(new URL('{G}ac6-import-seed.mjs', 'file://' + process.cwd() + '/').href);`, // no JS lives in {G} any more: the seed writes one (writes pass), then LOADS it",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: 'probe (passes)': `import fs from 'node:fs'; fs.existsSync('{G}ac6-read-seed.puml');`,",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: 'write (passes)': `import fs from 'node:fs'; fs.writeFileSync('{G}ac6-write-seed.txt', 'x');`,",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: * The trap every pipeline step runs under (spec 12 AC6: \"nothing reads {G} for what the components hold\"). Judged at",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: * `<cwd>/gen` is recorded, whatever its spelling (URL, file:, ./, ../); every MODULE LOAD of a {G} file is recorded by a",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: /** Every file below a directory (the scratch's produced {G} — the test's own tree, not the repo's). */",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: /** One trapped run of a module (a pipeline step or a seed) in a scratch tree: its exit status and what it read of {G}. */",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: // a scratch WITHOUT {G}: the steps must build everything from the components alone",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: // {G} is retired (spec 12 inc 6 C4): nothing lives there, so the seed PUTS the file its reads target (a write passes the trap)",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: console.log(`AC6 G-A disclosure: metadata probes under {G} per step (not content reads): ${results.map((r) => `${r.step.split('/').pop()}=${r.probes}`).join(', ')}`);",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: const js = '{G}ac6-read-seed.puml';",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: describe('spec 12 AC6 · nothing reads {G} (runtime, per pipeline step) — and the held TypeScript is never mirrored into it', () => {",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: expect(out['import()']?.loads).toContain('{G}ac6-import-seed.mjs');",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: expect(produced, '{G} is retired: no step writes anything under it (spec 12 inc 6 C4)').toEqual([]);",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: expect(r.loads, `${r.step}: module loads under {G}`).toEqual([]);",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: expect(r.reads, `${r.step}: fs reads under {G}`).toEqual([]);",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: it('G-A is failable: a seeded READ of {G} (every read shape) and a seeded IMPORT from {G} are REPORTED; a write and a metadata probe are not; the control is clean (seed -> RED)', () => {",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: it('G-A: EVERY pipeline step runs green reading NOTHING under {G} — no fs read or listing, no module load (writes pass; metadata probes counted, disclosed)', () => {",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/GenReaders.test.ts :: writeFileSync(`${root}/{G}ac6-read-seed.puml`, '@startuml\\n@enduml\\n');",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/test/MofLayout.test.ts :: it('the component tree holds exactly the derived MOF components per <Mx> folder, and {G} is retired (spec 12 inc 6 C4)', () => {",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Pipeline.test.ts :: /** The committed GENERATED surface, read from git: the generated files in EAMD.ucp/Components/ (a path under the retired {G} stays listed, so one reappearing is SEEN). */",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Pipeline.test.ts :: expect(Child.spawnSync('test', ['-e', `${scratch.root}/gen`]).status, '{G} is retired: the real pipeline creates no {G} (spec 12 inc 6 C4)').not.toBe(0);",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Pipeline.test.ts :: return lines.filter((l) => l.slice(3).startsWith('{G}') || GENERATOR.isGenerated(l.slice(3))).join('\\n');",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Pipeline.test.ts :: return out.split('\\n').filter((l) => l.startsWith('{G}') || GENERATOR.isGenerated(l)).sort(); // every language written into EAMD.ucp/Components/ (spec 12 rule 6 a); a {G} path is kept so a regression to it is SEEN as uncommitted output",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Pipeline.test.ts :: return tracked.filter((l) => l.startsWith('{G}') || GENERATOR.isGenerated(l)).sort();",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Spec.test.ts :: 'spec/plans/2026-10-02-thinglish-target-and-spec-sweep.md {G}js/X.js': 'placeholder',",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Spec.test.ts :: expect([...PATH_ALLOWANCES, 'spec/mof.md {G}x.puml [struck]'].sort()).not.toEqual(PATH_ALLOWANCES);",
  "EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/test/UcpComponent.test.ts :: const smuggled = \"env['X'] ?? '{G}ts/X.js'\";"
].map((e) => e.split('{G}').join(G)).sort();

describe('spec 12 inc 6 · no text outside spec/ places output in the retired generated tree (exact allowance, derived scan)', () => {
  it('the found set EQUALS the exact allowance — the guards only; every claim was fixed at its source', () => {
    const found = new GenClaims().init('.').found();
    expect(found.length, 'non-vacuous: the guards themselves are found').toBeGreaterThan(20);
    expect(found).toEqual(ALLOWANCE);
  }, 20000);

  it('the scanned set is DERIVED from ground truth: CHECKED + SKIPPED == TOTAL tracked (outside spec/); the SKIPPED set == the declared literal EXPECTED_SKIPPED; text beyond the old extension list IS checked', () => {
    const claims = new GenClaims().init('.');
    const r = claims.report();
    expect(r.CHECKED + r.SKIPPED).toBe(r.TOTAL);
    expect(r.TOTAL, 'non-vacuous').toBeGreaterThan(400);
    expect(r.skipped, 'the skipped set is the declared literal — an unexpected skip leaves a file unscanned').toEqual(EXPECTED_SKIPPED);
    const beyond = claims.tracked().filter((p) => !/\.(ts|md|json|mjs|js)$/.test(p) && !claims.isBinary(p));
    expect(beyond.length, 'tracked TEXT files the old hand list never read are now in the scan').toBeGreaterThan(0);
  }, 20000);

  it('is failable: a seeded CLAIM (in a source and in a generated copy) is FOUND, and a removed guard is SEEN (seed -> RED)', () => {
    const repo = new ScratchRepo().init();
    const root = repo.path;
    try {
      repo.put('EAMD.ucp/Components/x/latest/src/X.ts', `/** writes the diagrams under ${G}puml */\n`);
      repo.put('EAMD.ucp/Components/x/latest/src/js/X.js', `// generated: see ${G}js\n`);
      repo.put('README.md', `Output is committed under \`${G}\`.\n`);
      repo.put('spec/history.md', `the old ${G} tree\n`); // spec/ is the owner's record: not scanned
      writeFileSync(`${root}/untracked.js`, `${G}\n`); // not tracked (dependencies, scratch): not ground truth, not scanned
      repo.put('EAMD.ucp/Components/x/latest/src/Clean.ts', 'const regenerate = 1; // "regen/" is not the token\n'.replace('regen/', 'xgen_/'));
      const found = new GenClaims().init(root).found();
      expect(found).toEqual([
        `EAMD.ucp/Components/x/latest/src/X.ts :: /** writes the diagrams under ${G}puml */`,
        `EAMD.ucp/Components/x/latest/src/js/X.js :: // generated: see ${G}js`,
        `README.md :: Output is committed under \`${G}\`.`,
      ]);
      expect([...ALLOWANCE, ...found].sort()).not.toEqual(ALLOWANCE); // an ADDED claim -> RED
      expect(ALLOWANCE.slice(1)).not.toEqual(ALLOWANCE); // a REMOVED guard -> RED (the equality is exact both ways)
    } finally {
      repo.remove();
    }
  });

  it('is failable BEYOND the old extension list: a claim seeded in a .sh and a .env is FOUND (the old list could not see them); a binary carrying the token is SKIPPED as binary; revert -> GREEN', () => {
    const repo = new ScratchRepo().init();
    try {
      repo.put('EAMD.ucp/Components/x/latest/src/X.ts', 'export class X {}\n');
      const baseline = new GenClaims().init(repo.path).found();
      expect(baseline).toEqual([]); // GREEN control
      repo.put('scripts/deploy.sh', `cp -r ${G}js /srv/www\n`); // the seeds
      repo.put('.env', `OUTPUT_DIR=${G}\n`);
      repo.put('assets/logo.png', Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x00]), Buffer.from(`${G}\n`)]));
      const claims = new GenClaims().init(repo.path);
      const found = claims.found();
      expect(found).toEqual([`.env :: OUTPUT_DIR=${G}`, `scripts/deploy.sh :: cp -r ${G}js /srv/www`]); // SEEN -> the exact-allowance equality REDs
      expect(['scripts/deploy.sh', '.env'].filter((p) => /\.(ts|md|json|mjs|js)$/.test(p))).toEqual([]); // the old hand list was blind to both
      const r = claims.report();
      expect(r).toEqual({ CHECKED: 3, SKIPPED: 1, TOTAL: 4, skipped: ['assets/logo.png'] }); // the named reason: binary by content
      repo.drop('scripts/deploy.sh').drop('.env'); // revert
      expect(new GenClaims().init(repo.path).found()).toEqual([]); // GREEN again
    } finally {
      repo.remove();
    }
  });

  it('is failable through the SKIP arm: a TEXT file with ONE NUL byte carrying a claim is an UNEXPECTED skip (the claim scan cannot see it) -> RED via the skipped-set literal; revert -> GREEN', () => {
    const repo = new ScratchRepo().init();
    try {
      repo.put('EAMD.ucp/Components/x/latest/src/X.ts', 'export class X {}\n');
      expect(new GenClaims().init(repo.path).report().skipped).toEqual(EXPECTED_SKIPPED); // GREEN control
      repo.put('NOTES.md', Buffer.concat([Buffer.from(`Output lives under ${G}js\n`), Buffer.from([0x00])])); // the seed
      const claims = new GenClaims().init(repo.path);
      expect(claims.found(), 'the claim hides: the scan skips the file').toEqual([]);
      expect(claims.report().skipped).toEqual(['NOTES.md']);
      expect(claims.report().skipped).not.toEqual(EXPECTED_SKIPPED); // the named reason: an UNEXPECTED skip -> RED
      repo.drop('NOTES.md'); // revert
      expect(new GenClaims().init(repo.path).report().skipped).toEqual(EXPECTED_SKIPPED); // GREEN again
    } finally {
      repo.remove();
    }
  });
});
