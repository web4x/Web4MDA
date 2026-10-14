import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { Child } from './Child.js';
import { TrackedTree } from './TrackedTree.js';
import { Scratch } from './Scratch.js';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * The retired generated tree's token, spelled as {G} (oopTester, after oopPO's cross-gate catch 2026-10-02): ARM6 SCANS for it,
 * GenClaims scans every tracked text file for it — so ARM6's own text never carries it literally, the SAME no-self-exemption
 * rule GenClaims applies to itself. No allowance line, no path exemption: a literal claim written here is still caught.
 */
const G = ['g', 'en', '/'].join('');

/**
 * The docs on disk — spec index coverage, README->index, and every npm-script named in ANY doc.
 * All DERIVED from disk (readdirSync / readFileSync / package.json), never a hard-coded list: a forgotten
 * spec, a README that stops pointing at the index, or a doc that names an npm script package.json does not
 * define all surface as failing sets. Phantom script names are allowed ONLY when a STRUCTURAL marker proves
 * them not-current — the line is a blockquote (>) or the token is struck (~~...~~) — never a keyword/exclusion
 * list (that is the denylist shape that green-by-omits; spec/bootstrap.md AC8). Every allowance is printed.
 */
class Docs {
  constructor() {}
  init(): this {
    return this;
  }
  unreferencedSpecs(indexText = readFileSync('spec/index.md', 'utf8'), files = readdirSync('spec')): string[] {
    return files.filter((f) => f.endsWith('.md') && f !== 'index.md' && !indexText.includes(f)).sort();
  }
  packageScripts(pkg = readFileSync('package.json', 'utf8')): string[] {
    return Object.keys((JSON.parse(pkg) as { scripts?: Record<string, string> }).scripts ?? {}).sort();
  }
  /** README + every spec/*.md — the docs the script rule scans (NOT test/ or src/: ratified docs scope). */
  docFiles(): string[] {
    return ['README.md', ...readdirSync('spec').filter((f) => f.endsWith('.md')).map((f) => `spec/${f}`)];
  }
  /**
   * ARM7 scope (oopPO 2026-10-12, gap measured by seed: a bad plan citation stayed GREEN): every *.md under spec/plans/,
   * DERIVED by walking the folder (recursive, never a hand list) — plans carry rulings, so their citations must not rot.
   */
  planFiles(dir = 'spec/plans'): string[] {
    return readdirSync(dir, { withFileTypes: true })
      .flatMap((e) => (e.isDirectory() ? this.planFiles(`${dir}/${e.name}`) : e.name.endsWith('.md') ? [`${dir}/${e.name}`] : []))
      .sort();
  }
  private tokens(text: string): string[] {
    const names: string[] = [];
    for (const m of text.matchAll(/npm run ([\w:-]+)/g)) names.push(m[1] ?? '');
    for (const m of text.matchAll(/npm (test|start|stop|restart)\b/g)) names.push(m[1] ?? '');
    return names;
  }
  /** One line -> the phantom tokens that are VIOLATIONS (unmarked) vs ALLOWED (blockquote / struck), with why. */
  classify(line: string, defined: string[]): { violations: string[]; allowed: string[] } {
    const phantom = this.tokens(line).filter((s) => !defined.includes(s));
    if (phantom.length === 0) return { violations: [], allowed: [] };
    if (/^\s*>/.test(line)) return { violations: [], allowed: phantom.map((s) => `${s} [blockquote]`) };
    const masked = line.replace(/~~[^~]*~~/g, (m) => ' '.repeat(m.length));
    const unmarked = this.tokens(masked).filter((s) => !defined.includes(s));
    const struck = phantom.filter((s) => !unmarked.includes(s));
    return { violations: unmarked, allowed: struck.map((s) => `${s} [struck]`) };
  }
  /** The allowance MULTISET keyed FILE + TOKEN + MARKER: line numbers stripped (an edit that shifts lines must not RED), COUNT kept (a duplicated allowance is a change). */
  keyedAllowances(allowed: string[]): string[] {
    return allowed.map((a) => a.replace(/:\d+ /, ' ')).sort();
  }
  /**
   * ARM5 scope, fixed STRUCTURALLY (never by what fails): a backticked REPO-FILE citation has no whitespace, glob,
   * placeholder or ellipsis, contains '/', ends in a file extension, and is neither absolute nor a URL, nor a RELATIVE
   * MODULE SPECIFIER (`./` or `../` — code, resolved against an importing file, not a repo path; oopPO ruling). It does
   * NOT depend on today's top-level folders — a stale `src/...` or `test/...` citation stays IN scope (that is the rot).
   */
  fileCitations(line: string): string[] {
    const out: string[] = [];
    for (const m of line.matchAll(/`([^`\n]+)`/g)) {
      const t = (m[1] ?? '').trim().replace(/:\d+(-\d+)?$/, '').replace(/#.*$/, '');
      if (/\s|^https?:|[()=;,{}'"*<>|…]|^\.\.\.|^\/|^\.\.?\//.test(t)) continue;
      if (t.includes('/') && /\.(ts|mts|mjs|cjs|js|md|json|puml|svg|mmd|sh|ya?ml|txt|html)$/.test(t)) out.push(t);
    }
    return out;
  }
  /** The tracked tree (git ls-files) as files + every ancestor directory: a citation RESOLVES iff it names either. */
  trackedPaths(): Set<string> {
    const paths = new Set<string>();
    for (const f of new TrackedTree().init().files) { // TrackedTree owns the buffer policy (no ceiling): the whole tracked list grows past 1 MiB
      paths.add(f);
      const parts = f.split('/');
      for (let i = 1; i < parts.length; i++) paths.add(parts.slice(0, i).join('/'));
    }
    return paths;
  }
  /** One line -> unresolved citations that are VIOLATIONS (unmarked) vs ALLOWED (blockquote / struck), exactly like ARM3. */
  classifyPaths(line: string, tracked: Set<string>): { violations: string[]; allowed: string[] } {
    const dead = this.fileCitations(line).filter((p) => !tracked.has(p));
    if (dead.length === 0) return { violations: [], allowed: [] };
    if (/^\s*>/.test(line)) return { violations: [], allowed: dead.map((p) => `${p} [blockquote]`) };
    const masked = line.replace(/~~[^~]*~~/g, (m) => ' '.repeat(m.length));
    const unmarked = this.fileCitations(masked).filter((p) => !tracked.has(p));
    return { violations: unmarked, allowed: dead.filter((p) => !unmarked.includes(p)).map((p) => `${p} [struck]`) };
  }
  scanPaths(files = this.docFiles(), tracked = this.trackedPaths()): { violations: string[]; allowed: string[] } {
    const violations: string[] = [];
    const allowed: string[] = [];
    for (const file of files) {
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          const c = this.classifyPaths(line, tracked);
          for (const v of c.violations) violations.push(`${file}:${i + 1} ${v}`);
          for (const a of c.allowed) allowed.push(`${file}:${i + 1} ${a}`);
        });
    }
    return { violations: violations.sort(), allowed: allowed.sort() };
  }
  scan(files = this.docFiles(), pkg?: string): { violations: string[]; allowed: string[] } {
    const defined = this.packageScripts(pkg);
    const violations: string[] = [];
    const allowed: string[] = [];
    for (const file of files) {
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          const c = this.classify(line, defined);
          for (const v of c.violations) violations.push(`${file}:${i + 1} ${v}`);
          for (const a of c.allowed) allowed.push(`${file}:${i + 1} ${a}`);
        });
    }
    return { violations: violations.sort(), allowed: allowed.sort() };
  }
  /**
   * ARM6 scope, fixed STRUCTURALLY before any result was seen (oopTester 2026-10-02): a TOP-LEVEL path mention is
   * `{G}`, `src/` or `test/` (and anything after it) NOT preceded by a path character — so `<C>/latest/src/ts/X.ts`
   * is a component path and out of scope, while bare `src/`, `{G}js/` or prose "test/Foo.test.ts" are in. Backticked
   * or not, with or without an extension: this is exactly what ARM5 (backticked file citations only) cannot see.
   */
  topLevelMentions(line: string): string[] {
    return [...line.matchAll(/(?<![A-Za-z0-9_./@-])(?:gen|src|test)\/[^\s`'"“”‘’()[\]|,;*]*/g)].map((m) => m[0]);
  }
  /** One line -> top-level mentions that are LIVE (violations) vs SKIPPED with the structural marker that exempts them. */
  classifyTopLevel(line: string): { violations: string[]; skipped: string[] } {
    const all = this.topLevelMentions(line);
    if (all.length === 0) return { violations: [], skipped: [] };
    if (/^\s*>/.test(line)) return { violations: [], skipped: all.map((m) => `${m} [blockquote]`) };
    const blank = (x: string): string => ' '.repeat(x.length);
    const noStruck = line.replace(/~~[^~]*~~/g, blank);
    // ruling oopPO 2026-10-02: a quote is exempt ONLY when EXPLICITLY attributed to Tron — `Tron` within 40 chars before
    // the opening quote, no other quote between (`Tron, 2026-09-21: "…"`, `Tron: “…”`). An unattributed quote is LIVE:
    // quoting a stale path must never hide it (a generic quote exemption is an evasion hole).
    const live = this.topLevelMentions(noStruck.replace(/(?<=\bTron\b[^"“”\n]{0,40})("[^"]*"|“[^”]*”)/g, blank));
    const afterStrike = this.topLevelMentions(noStruck);
    const pool = [...live];
    const take = (m: string): boolean => {
      const i = pool.indexOf(m);
      if (i < 0) return false;
      pool.splice(i, 1);
      return true;
    };
    const skipped: string[] = [];
    const strikePool = [...afterStrike];
    for (const m of all) {
      if (take(m)) continue;
      const i = strikePool.indexOf(m);
      if (i >= 0) {
        strikePool.splice(i, 1);
        skipped.push(`${m} [tron-verbatim]`);
      } else skipped.push(`${m} [struck]`);
    }
    return { violations: live, skipped };
  }
  /**
   * ARM6 tree-awareness (oopPO ruling 2026-10-02 — DERIVED from structure, never a marker): inside a ``` fence, a row's
   * depth is its leading run of spaces / box glyphs (│├└─), its ancestors are the nearest preceding rows of smaller depth,
   * and a row NESTED under a row whose name ends in `latest/` is COMPONENT-RELATIVE (its `src/`, `test/` are the
   * component's). Outside a fence there is no tree; the fence resets on close; the `latest/` row itself is not exempt.
   * Returns the 0-based indices of the component-relative rows.
   */
  componentRelativeRows(lines: string[]): Set<number> {
    const rows = new Set<number>();
    let fenced = false;
    let stack: { depth: number; name: string }[] = [];
    lines.forEach((line, i) => {
      if (/^\s*```/.test(line)) {
        fenced = !fenced;
        stack = [];
        return;
      }
      if (!fenced || line.trim() === '') return;
      const depth = (/^[\s│├└─]*/.exec(line)?.[0] ?? '').length;
      const name = line.slice(depth).split(/\s+/)[0] ?? '';
      while (stack.length > 0 && (stack[stack.length - 1]?.depth ?? 0) >= depth) stack.pop();
      if (stack.some((a) => a.name.endsWith('latest/'))) rows.add(i);
      stack.push({ depth, name });
    });
    return rows;
  }
  scanTopLevel(files = this.docFiles()): { violations: string[]; skipped: string[]; tree: string[]; total: number } {
    const violations: string[] = [];
    const skipped: string[] = [];
    const tree: string[] = [];
    for (const file of files) {
      const lines = readFileSync(file, 'utf8').split('\n');
      const relative = this.componentRelativeRows(lines);
      lines.forEach((line, i) => {
        if (relative.has(i)) {
          for (const m of this.topLevelMentions(line)) tree.push(`${file}:${i + 1} ${m} [component-relative row]`);
          return;
        }
        const c = this.classifyTopLevel(line);
        for (const v of c.violations) violations.push(`${file}:${i + 1} ${v}`);
        for (const k of c.skipped) skipped.push(`${file}:${i + 1} ${k}`);
      });
    }
    return { violations: violations.sort(), skipped: skipped.sort(), tree: tree.sort(), total: violations.length + skipped.length };
  }
}

describe('spec + README stay TRUE by construction (doc-rot gate — derived from disk, never a hard list)', () => {
  it('ARM1: every spec/ file except index.md is referenced by spec/index.md', () => {
    expect(new Docs().init().unreferencedSpecs()).toEqual([]);
  });
  it('ARM1 is failable: a spec the index never names is REPORTED (derived, not a hard list)', () => {
    expect(new Docs().init().unreferencedSpecs('references only mof.md and ucp.md', ['mof.md', 'ucp.md', 'PHANTOM.md', 'index.md'])).toEqual(['PHANTOM.md']);
  });
  /** ARM2's ONE predicate — the gate and its failability arm share it, so the proof exercises the gate's own code. */
  const linksIndex = (readme: string): boolean => readme.includes('spec/index.md');
  it('ARM2: README points at spec/index.md, so it never duplicates a list that rots', () => {
    expect(linksIndex(readFileSync('README.md', 'utf8'))).toBe(true);
  });
  it('ARM2 is failable by INJECTION: the SAME predicate reports a fabricated README that never links the index, accepts one that does', () => {
    expect(linksIndex('see [the index](spec/index.md)'), 'GREEN control').toBe(true);
    expect(linksIndex('a README that inlines the rules and never links the index'), 'SEED -> RED').toBe(false);
  });
  it('ARM3 (WIDENED to all docs): every npm-script named in README + every spec EXISTS in package.json, unless blockquoted or struck', () => {
    const { violations, allowed } = new Docs().init().scan();
    console.log(`doc-rot ARM3 allowances (${allowed.length}) — every marked phantom, printed so no allowance hides:\n${allowed.join('\n')}`);
    expect(violations).toEqual([]);
  });
  /** The EXACT asserted allowance multiset (oopPO ruling): every structurally-marked phantom the docs may name, and NOTHING else. */
  const ALLOWANCES = [
    'spec/bootstrap.md build [blockquote]', // Tron's verbatim quote
    'spec/bootstrap.md build [struck]', // rule 1: no npm run build
    'spec/bootstrap.md build [struck]', // AC18's own allowance prose names it, struck — a MULTISET: the old Set collapsed this duplicate
    'spec/bootstrap.md generate:graph [struck]', // the abolished four-step chain (before-state)
    'spec/bootstrap.md generate:oosh [struck]',
    'spec/bootstrap.md generate:sample [struck]',
    'spec/index.md build [struck]', // the index row
  ].sort();

  it('ARM3 GREEN direction on REAL disk: the allowance set is EXACT — an ADDED or a REMOVED allowance REDs (a marker is a disclosed exemption, never a silent one)', () => {
    const docs = new Docs().init();
    expect(docs.keyedAllowances(docs.scan().allowed)).toEqual(ALLOWANCES);
  });

  it('ARM3 exact allowance set is failable BOTH ways: added, removed and duplicated allowances all differ from the asserted multiset', () => {
    const docs = new Docs().init();
    const real = ALLOWANCES.map((k, i) => k.replace(' ', `:${i + 1} `));
    expect(docs.keyedAllowances(real)).toEqual(ALLOWANCES); // line numbers stripped
    expect(docs.keyedAllowances([...real, 'spec/mof.md:9 generate [struck]'])).not.toEqual(ALLOWANCES); // ADDED
    expect(docs.keyedAllowances(real.slice(1))).not.toEqual(ALLOWANCES); // REMOVED
    expect(docs.keyedAllowances([...real, real[0] ?? ''])).not.toEqual(ALLOWANCES); // DUPLICATED (multiset count)
  });

  it('ARM3 RED direction is failable: a plain current-tense phantom instruction is a VIOLATION, a marked one is ALLOWED', () => {
    const docs = new Docs().init();
    const defined = ['start'];
    expect(docs.classify('Build it: `npm run build`, then `npm start`.', defined)).toEqual({ violations: ['build'], allowed: [] });
    expect(docs.classify('> quote: run `npm run build` first', defined)).toEqual({ violations: [], allowed: ['build [blockquote]'] });
    expect(docs.classify('the ~~`npm run build`~~ step is abolished', defined)).toEqual({ violations: [], allowed: ['build [struck]'] });
  });

  /**
   * ARM5 (doc-rot, oopPO 2026-09-30): every backticked repo-FILE citation in README + spec/*.md RESOLVES in the tracked
   * tree — derived, never a hand list. The AC4b move left 89/89 cited src/test paths stale while ARM1-3 stayed green.
   * Unresolved citations are allowed ONLY struck/blockquoted (ARM3's markers) or as an ASSERTED intentional non-file,
   * and the whole allowance multiset is asserted EXACT (a marker is a disclosed exemption, never a silent one).
   */
  // DERIVED by oopTester on the SWEPT tree (oopPO sweep d1056da9 on 0c6e081): exactly ARM5's own printed allowance set.
  // The sweep rewrote 4 top-level paths to component paths that are still intentional non-files (reason carried over
  // from the key each replaces) and STRUCK the rest; the struck ones are disclosed [struck] allowances.
  const PATH_ALLOWANCES = [
    'README.md EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Once/latest/src/ts/EAM/layer2/Once.ts [unbuilt]', // spec/once.md rule 1: the fixed future name, not built yet (was src/Once.ts)
    'spec/component-model.md latest/src/ts/X.ts [placeholder]', // (was src/X.ts, now struck in the text)
    'spec/component-model.md src/X.ts [struck]',
    'spec/eamd-ucp.md EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/Loose/latest/src/ts/EAM/layer2/Loose.ts [seed]', // AC1's named seed (was src/MOF/Loose.ts, now struck)
    'spec/eamd-ucp.md src/MOF/Loose.ts [struck]',
    'spec/eamd-ucp.md src/X.ts [struck]',
    'spec/index.md session/base-skills/radical-oop-law.md [cross-repo]', // the Claude workspace, not this repo
    'spec/mof.md scripts/preflight.mjs [struck]', // retired 86022bf, struck at f8e7e16
    'spec/mof.md test/Preflight.test.ts [struck]', // Preflight, retired and struck in the text
    'spec/once.md EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Once/latest/src/ts/EAM/layer2/Once.ts [unbuilt]',
    'spec/oosh-mda.md session/base-skills/gating-canon.md [cross-repo]',
    'spec/ucp.md src/Container.ts [struck]', // retired, now struck in the text (was a NON_FILES 'retired')
  ].sort();
  /** Intentional non-files that are NOT marked in the text: file + token -> reason (asserted, exact, printed; an unused entry is RED). */
  const NON_FILES: Record<string, string> = {
    'README.md EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Once/latest/src/ts/EAM/layer2/Once.ts': 'unbuilt',
    'spec/once.md EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Once/latest/src/ts/EAM/layer2/Once.ts': 'unbuilt',
    'spec/component-model.md latest/src/ts/X.ts': 'placeholder',
    'spec/eamd-ucp.md EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/Loose/latest/src/ts/EAM/layer2/Loose.ts': 'seed',
    'spec/index.md session/base-skills/radical-oop-law.md': 'cross-repo',
    'spec/oosh-mda.md session/base-skills/gating-canon.md': 'cross-repo',
  };
  /** NON_FILES keys no unresolved citation uses — a DEAD allowance would silently excuse a future stale path (fail-open). */
  const deadNonFiles = (violations: string[], nonFiles: Record<string, string> = NON_FILES): string[] =>
    Object.keys(nonFiles).filter((k) => !violations.some((v) => v.replace(/:\d+ /, ' ') === k)).sort();
  const pathVerdict = (r: { violations: string[]; allowed: string[] }): { violations: string[]; allowed: string[] } => {
    const keyed = (s: string): string => s.replace(/:\d+ /, ' ');
    const named = r.violations.filter((v) => NON_FILES[keyed(v)] !== undefined);
    return {
      violations: r.violations.filter((v) => !named.includes(v)),
      allowed: [...r.allowed.map(keyed), ...named.map((v) => `${keyed(v)} [${NON_FILES[keyed(v)] ?? ''}]`)].sort(),
    };
  };

  it('ARM5: every backticked repo-file citation in README + spec/*.md RESOLVES in the tree, except the EXACT asserted allowance set', () => {
    const docs = new Docs().init();
    const all = [...docs.docFiles()].flatMap((f) => readFileSync(f, 'utf8').split('\n').flatMap((l) => docs.fileCitations(l)));
    const raw = docs.scanPaths();
    const v = pathVerdict(raw);
    console.log(`doc-rot ARM5: ${all.length} repo-file citations, ${v.allowed.length} allowed (printed so none hides):\n${v.allowed.join('\n')}`);
    expect(all.length).toBeGreaterThan(0); // not a hollow green: the scan saw real citations
    expect(v.violations).toEqual([]);
    expect(v.allowed).toEqual(PATH_ALLOWANCES);
    expect(deadNonFiles(raw.violations), 'a NON_FILES entry no citation uses is a DEAD allowance').toEqual([]);
  });

  it('ARM5 RED direction is failable: a seeded stale path is a VIOLATION; struck, blockquoted and asserted non-files are ALLOWED', () => {
    const docs = new Docs().init();
    const tracked = new Set(['EAMD.ucp/Components/X/latest/src/ts/Real.ts', 'EAMD.ucp/Components/X/latest/src/ts', 'EAMD.ucp/Components/X/latest/src', 'EAMD.ucp/Components/X/latest', 'EAMD.ucp/Components/X', 'EAMD.ucp/Components']);
    expect(docs.classifyPaths('see `EAMD.ucp/Components/X/latest/src/ts/Real.ts` and `test/Gone.test.ts`', tracked)).toEqual({ violations: ['test/Gone.test.ts'], allowed: [] });
    expect(docs.classifyPaths('> quote: `test/Gone.test.ts`', tracked)).toEqual({ violations: [], allowed: ['test/Gone.test.ts [blockquote]'] });
    expect(docs.classifyPaths('the ~~`test/Gone.test.ts`~~ file is retired', tracked)).toEqual({ violations: [], allowed: ['test/Gone.test.ts [struck]'] });
    expect(docs.classifyPaths('a directory `EAMD.ucp/Components/X/latest/src/ts` resolves', tracked)).toEqual({ violations: [], allowed: [] });
    expect(pathVerdict({ violations: ['spec/index.md:9 session/base-skills/radical-oop-law.md', 'spec/index.md:10 src/Stale.ts'], allowed: [] })).toEqual({
      violations: ['spec/index.md:10 src/Stale.ts'],
      allowed: ['spec/index.md session/base-skills/radical-oop-law.md [cross-repo]'],
    }); // a LIVE NON_FILES key (src/Container.ts was struck by the sweep — no longer a non-file allowance)
  });

  it('ARM5 scope is structural: patterns, placeholders, ellipses, absolute paths, URLs, relative module specifiers and bare names are not repo-file citations', () => {
    const docs = new Docs().init();
    expect(docs.fileCitations('`src/**/Name.ts` `<Component>/latest/test/x.ts` `.../Web4MDA.ts` `/var/dev/x.md` `https://a.b/c.md` `Model.ts` `text/plain` `src/`')).toEqual([]);
    expect(docs.fileCitations('`./Model.class.js` `../Displayable.interface.js` `../../X.ts`')).toEqual([]); // specifiers: code, not repo paths
    expect(docs.fileCitations('`test/Old.test.ts` and `src/Stale.ts:12`')).toEqual(['test/Old.test.ts', 'src/Stale.ts']);
  });

  it('ARM5 exact allowance set is failable BOTH ways: an added, removed or duplicated allowance differs from the asserted multiset', () => {
    expect([...PATH_ALLOWANCES, 'spec/mof.md gen/x.puml [struck]'].sort()).not.toEqual(PATH_ALLOWANCES);
    expect(PATH_ALLOWANCES.slice(1)).not.toEqual(PATH_ALLOWANCES);
    expect([...PATH_ALLOWANCES, PATH_ALLOWANCES[0] ?? ''].sort()).not.toEqual(PATH_ALLOWANCES);
    // the dead-allowance guard is failable: an entry no citation uses is reported by name, a used one is not
    expect(deadNonFiles(['spec/x.md:3 src/Used.ts'], { 'spec/x.md src/Used.ts': 'seed', 'spec/x.md src/Gone.ts': 'seed' })).toEqual(['spec/x.md src/Gone.ts']);
  });
});

/**
 * ARM4 — the README State table as EVIDENCE, every claim derivable from disk (never a hand list).
 * Only the State cell is read: that is where each row cites its evidence in backticks.
 * BUILT row: every cited class resolves to exactly one src/**\/Name.ts, every cited src/spec path and test exists,
 * and classes and tests are LINKED both ways — each cited class is imported by >=1 cited test, each cited test
 * imports >=1 cited class (import specifiers resolved relative to the test file, .js -> .ts; a name in a comment or
 * string does not count). SPECIFIED-ONLY row: its cited spec exists and its cited artifact class does NOT exist yet.
 * A row whose state is neither is SKIPPED and printed, never silently green.
 * The specified-only artifact name is the one the cited spec FIXES (spec/once.md rule 1: src/Once.ts), not a guess.
 */
class StatusTable {
  private classIndex: Map<string, string[]> | undefined = undefined;
  constructor() {}
  init(): this {
    return this;
  }
  rows(readme = readFileSync('README.md', 'utf8')): Array<{ what: string; state: string }> {
    const lines = readme.split('\n');
    const start = lines.findIndex((l) => /^\|\s*\|\s*State\s*\|/.test(l));
    const out: Array<{ what: string; state: string }> = [];
    if (start < 0) return out;
    for (let i = start + 2; i < lines.length && (lines[i] ?? '').startsWith('|'); i++) {
      const cells = (lines[i] ?? '').split('|').slice(1, -1);
      out.push({ what: (cells[0] ?? '').trim(), state: cells.slice(1).join('|').trim() });
    }
    return out;
  }
  private classes(): Map<string, string[]> {
    if (this.classIndex !== undefined) return this.classIndex;
    const index = new Map<string, string[]>();
    const walk = (dir: string): void => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = `${dir}/${e.name}`;
        if (e.isDirectory() && !new M1Catalog().isScratch(p)) walk(p);
        else if (e.name.endsWith('.ts') && !p.includes('/latest/test/')) index.set(e.name.slice(0, -3), [...(index.get(e.name.slice(0, -3)) ?? []), p]);
      }
    };
    walk('EAMD.ucp/Components');
    this.classIndex = index;
    return index;
  }
  /** The src files a test imports — static and string-literal dynamic specifiers, resolved relative to the test file. */
  imports(test: string): string[] {
    const text = readFileSync(test, 'utf8');
    const out: string[] = [];
    for (const m of text.matchAll(/(?:\bfrom|\bimport\s*\()\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
      out.push(relative(process.cwd(), resolve(dirname(test), m[1] ?? '')).replace(/\.js$/, '.ts'));
    }
    return out;
  }
  check(readme?: string): { checked: number; skipped: string[]; total: number; violations: string[] } {
    const rows = this.rows(readme);
    const violations: string[] = [];
    const skipped: string[] = [];
    let checked = 0;
    for (const row of rows) {
      const label = row.what.replace(/\*/g, '').slice(0, 40);
      const tokens = [...row.state.matchAll(/`([^`]+)`/g)].map((m) => m[1] ?? '');
      const tests = tokens.filter((t) => /^test\/.+\.test\.ts$/.test(t) || /^EAMD\.ucp\/Components\/.+\/latest\/test\/.+\.test\.ts$/.test(t)); // AC4b: a gate lives in its component's latest/test/
      const paths = tokens.filter((t) => /^(src|EAMD\.ucp\/Components|gen|spec)\//.test(t) && !tests.includes(t)); // AC4: EAMD.ucp/Components/ is the source tree
      const names = tokens.filter((t) => /^[A-Z][A-Za-z0-9]*$/.test(t));
      if (/^\*\*built and gated/.test(row.state)) {
        checked++;
        if (names.length === 0 || tests.length === 0) violations.push(`[${label}] built row cites no class or no gate test`);
        for (const p of [...paths, ...tests]) if (!existsSync(p)) violations.push(`[${label}] cited path missing: ${p}`);
        const srcOf = new Map<string, string>();
        for (const n of names) {
          const found = this.classes().get(n) ?? [];
          if (found.length !== 1) violations.push(`[${label}] class ${n} resolves to ${found.length} src files`);
          else srcOf.set(n, found[0] ?? '');
        }
        const imported = new Map(tests.filter((t) => existsSync(t)).map((t) => [t, this.imports(t)]));
        for (const [n, src] of srcOf) if (![...imported.values()].some((i) => i.includes(src))) violations.push(`[${label}] class ${n} is imported by no cited test`);
        for (const [t, i] of imported) if (![...srcOf.values()].some((src) => i.includes(src))) violations.push(`[${label}] test ${t} imports no cited class`);
      } else if (/^\*\*specified only/.test(row.state)) {
        checked++;
        // per row STATE: a specified row's spec must exist, but its ARTIFACT (class name or src/**.ts path) must be ABSENT
        const specs = paths.filter((p) => p.startsWith('spec/'));
        const artifactPaths = paths.filter((p) => /^(src|EAMD\.ucp\/Components)\/.+\.ts$/.test(p)); // AC4: the source tree is EAMD.ucp/Components/ (a legacy src/ citation is still checked)
        if (specs.length === 0) violations.push(`[${label}] specified row cites no spec`);
        for (const p of specs) if (!existsSync(p)) violations.push(`[${label}] cited spec missing: ${p}`);
        if (names.length === 0 && artifactPaths.length === 0) violations.push(`[${label}] specified row names no artifact`);
        for (const n of names) if ((this.classes().get(n) ?? []).length > 0) violations.push(`[${label}] artifact ${n} EXISTS in src but the row says specified only`);
        for (const p of artifactPaths) if (existsSync(p)) violations.push(`[${label}] artifact path ${p} EXISTS but the row says specified only`);
      } else skipped.push(`[${label}] unrecognised state: ${row.state.slice(0, 40)}`);
    }
    return { checked, skipped, total: rows.length, violations };
  }
}

describe('ARM4 — the README State table is derivable from disk (built = class + linked gate exists; specified = artifact absent)', () => {
  it('ARM4: every State row checks out against src/, spec/ and test/ — report CHECKED/SKIPPED/TOTAL', () => {
    const r = new StatusTable().init().check();
    console.log(`ARM4 status table: CHECKED ${r.checked} / SKIPPED ${r.skipped.length} / TOTAL ${r.total}${r.skipped.length ? `\n${r.skipped.join('\n')}` : ''}`);
    expect(r.violations).toEqual([]);
    expect(r.checked, 'never vacuous').toBeGreaterThan(0);
    expect(r.checked + r.skipped.length).toBe(r.total);
    // asserted, not just printed: agent runs (CLAUDECODE) auto-select a quiet reporter that hides passing console output
    expect(r.skipped, 'an unclassified row must not hide').toEqual([]);
  });
  const table = (row: string): string => `| | State |\n|---|---|\n${row}\n`;
  it('ARM4 failable (1): a BUILT row naming a class that does not exist is RED with that reason', () => {
    const r = new StatusTable().init().check(table('| x | **built and gated** — `NoSuchClassXyz`; gate `test/MOF/OoshUnit.test.ts` |'));
    expect(r.violations).toContain('[x] class NoSuchClassXyz resolves to 0 src files');
  });
  it('ARM4 failable (2): a SPECIFIED-ONLY row whose artifact already exists is RED (built but still marked specified)', () => {
    const r = new StatusTable().init().check(table('| x | **specified only — not built** — `spec/once.md`; no `OoshUnit` in `src/` |'));
    expect(r.violations).toContain('[x] artifact OoshUnit EXISTS in src but the row says specified only');
  });
  it('ARM4 (4): a SPECIFIED-ONLY row citing its ABSENT future path is GREEN (the spec-fixed name, not yet built)', () => {
    const r = new StatusTable().init().check(table('| x | **specified only — not built** — `spec/once.md`; no `src/NoSuchFutureOnce.ts` yet |'));
    expect(r.violations).toEqual([]);
  });
  it('ARM4 failable (5): a SPECIFIED-ONLY row whose cited artifact PATH already exists is RED (built but still marked specified)', () => {
    const r = new StatusTable().init().check(table('| x | **specified only — not built** — `spec/once.md`; no `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/OoshUnit/latest/src/ts/EAM/layer2/OoshUnit.ts` yet |'));
    expect(r.violations, r.violations.join(' | ')).toContain('[x] artifact path EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/OoshUnit/latest/src/ts/EAM/layer2/OoshUnit.ts EXISTS but the row says specified only');
  });
  it('ARM4 failable (3): a BUILT row whose cited test exists but does not import the class is RED (built is not gated)', () => {
    const r = new StatusTable().init().check(table('| x | **built and gated** — `OoshUnit`; gate `EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/test/M1Graph.test.ts` |'));
    expect(r.violations).toContain('[x] class OoshUnit is imported by no cited test');
    expect(r.violations).toContain('[x] test EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/test/M1Graph.test.ts imports no cited class');
  });
});

/**
 * ARM6 (doc-rot, oopTester 2026-10-02, plan of record 2026-10-02-thinglish-target-and-spec-sweep Part 2): no LIVE-NORMATIVE
 * mention of a top-level `{G}`, `src/` or `test/` path in README + spec/*.md — none exists since S1/AC4b, so every live
 * mention teaches a layout that is not there. Exempt ONLY by structure: blockquote, struck, a quote attributed to Tron,
 * and spec/plans/ (dated plans record history; docFiles() is non-recursive). Reported CHECKED/SKIPPED/TOTAL, every
 * skipped mention printed so no exemption hides.
 */
describe(`ARM6 — no live-normative top-level ${G} src/ test/ path in README + spec/*.md`, () => {
  it(`ARM6: every top-level ${G} src/ test/ mention is struck, blockquoted or a Tron-attributed quote — report CHECKED/SKIPPED/TOTAL`, () => {
    const r = new Docs().init().scanTopLevel();
    console.log(
      `ARM6 top-level paths: CHECKED ${r.violations.length} live / SKIPPED ${r.skipped.length} marked / TOTAL ${r.total}` +
        ` (+ ${r.tree.length} component-relative tree rows, derived, NOT top-level)` +
        `\nLIVE (each a violation):\n${r.violations.join('\n')}\nSKIPPED (printed so none hides):\n${r.skipped.join('\n')}` +
        `\nTREE (printed so none hides):\n${r.tree.join('\n')}`,
    );
    expect(r.total).toBeGreaterThan(0); // not hollow: the scan saw real mentions
    expect(r.violations).toEqual([]);
  });

  it(`ARM6 RED direction is failable: a seeded \`${G}js/X.js\` is a VIOLATION by name, backticked or in prose`, () => {
    const docs = new Docs().init();
    expect(docs.classifyTopLevel(`the browser build lands in \`${G}js/X.js\``).violations).toEqual([`${G}js/X.js`]);
    expect(docs.classifyTopLevel(`write ${G}js/X.js, then src/ and test/Foo.test.ts`).violations).toEqual([`${G}js/X.js`, 'src/', 'test/Foo.test.ts']);
  });

  it('ARM6 exemptions are structural and failable: blockquote, struck, Tron-attributed quote are SKIPPED with their marker; component paths are not mentions', () => {
    const docs = new Docs().init();
    expect(docs.classifyTopLevel(`> history: \`${G}js/X.js\``)).toEqual({ violations: [], skipped: [`${G}js/X.js [blockquote]`] });
    expect(docs.classifyTopLevel(`the ~~\`${G}js/X.js\`~~ file is retired`)).toEqual({ violations: [], skipped: [`${G}js/X.js [struck]`] });
    expect(docs.classifyTopLevel(`Tron: "put it in ${G}js/X.js"`)).toEqual({ violations: [], skipped: [`${G}js/X.js [tron-verbatim]`] });
    expect(docs.classifyTopLevel(`(Tron, 2026-09-21: “put it in ${G}js/X.js”) — and ${G}js/Y.js too`)).toEqual({ violations: [`${G}js/Y.js`], skipped: [`${G}js/X.js [tron-verbatim]`] });
    // the evasion hole is CLOSED: an UNATTRIBUTED quote is LIVE, and so is one whose `Tron` is too far away
    expect(docs.classifyTopLevel(`the old doc said "put it in ${G}js/X.js"`)).toEqual({ violations: [`${G}js/X.js`], skipped: [] });
    expect(docs.classifyTopLevel(`Tron ruled this long ago, and much later in this very long sentence a note says "${G}js/Z.js"`)).toEqual({ violations: [`${G}js/Z.js`], skipped: [] });
    expect(docs.classifyTopLevel(`Tron: "a" and then "${G}js/W.js"`)).toEqual({ violations: [`${G}js/W.js`], skipped: [] });
    expect(docs.topLevelMentions(`\`EAMD.ucp/Components/X/latest/${G}js/X.js\` \`<C>/latest/src/ts/A.ts\` ../test/x latest/test/ ./src/a`)).toEqual([]);
    expect(docs.topLevelMentions('contest/ subsrc/ gen_x/ mytest/a')).toEqual([]);
  });

  it('ARM6 tree-awareness is DERIVED and failable BOTH ways: rows nested under `latest/` in a fence are component-relative; nothing else is', () => {
    const docs = new Docs().init();
    const rows = (text: string): number[] => [...docs.componentRelativeRows(text.split('\n'))];
    const fence = (body: string): string => ['```', body, '```'].join('\n');
    // GREEN: nested under `latest/` (plain and box-glyph trees), including a description column naming src/
    expect(rows(fence(['Pkg/', '  latest/', '    src/<lang>/', '    test/   beside src/'].join('\n')))).toEqual([3, 4]);
    expect(rows(fence(['│ └── latest/', '│     └── src/'].join('\n')))).toEqual([2]);
    // RED: the `latest/` row itself, a SIBLING of latest/, a row under a NON-latest/ dir
    expect(rows(fence(['Pkg/', '  latest/', '  src/'].join('\n')))).toEqual([]);
    expect(rows(fence(['Pkg/', '  other/', '    src/'].join('\n')))).toEqual([]);
    // RED: no tree OUTSIDE a fence; the fence RESETS on close
    expect(rows(['latest/', '  src/'].join('\n'))).toEqual([]);
    expect(rows([fence(['  latest/', '    src/'].join('\n')), '    src/'].join('\n'))).toEqual([2]);
  });

  it('ARM6 scope: spec/plans/ is excluded STRUCTURALLY (non-recursive docFiles) — and the exclusion is real, not vacuous', () => {
    const files = new Docs().init().docFiles();
    expect(files.some((f) => f.startsWith('spec/plans/'))).toBe(false);
    expect(readdirSync('spec/plans').filter((f) => f.endsWith('.md')).length).toBeGreaterThan(0);
    expect(files).toContain('README.md');
  });
});

/**
 * ARM7 (doc-rot over spec/plans, oopTester 2026-10-12 — oopPO F1, HISTORY RULING D+C): EVERY backticked repo-file citation in
 * every plan is checked, NONE skipped by date, against the RIGHT TIME: an OPEN plan (Status CURRENT/NEXT) resolves on TODAY's
 * tracked tree; a DATED plan's citation resolves AT THE COMMIT THAT INTRODUCED IT (refined ruling below) — a record must have
 * been true WHEN WRITTEN.
 * The open set is never self-declared: the plans whose Status says open must EQUAL spec/index.md's CURRENT/NEXT rows.
 * C: a citation whose first segment is not a top-level name of THAT tree is component-relative and resolves as a path suffix.
 * ARM5's own extraction (fileCitations) and markers (blockquote / struck) apply; reported per mode CHECKED / SKIPPED / TOTAL.
 * RULING (a) (oopPO 2026-10-12): a DATED citation unresolved at its date is a PROMISE — KEPT (resolved, counted as
 * checked, printed) when the path existed at some commit AFTER that date; a path that NEVER existed after it stays RED.
 * REFINED RULING (oopPO 2026-10-12): a DATED citation is dated by the commit that INTRODUCED THAT CITATION in that file
 * (earliest added line carrying it, plan history followed across renames) — NOT by line blame, because strike-in-place
 * (house law) re-authors the whole line and would date its untouched SIBLINGS to today.
 */
type PlanScan = { checked: number; skipped: number; total: number; violations: string[]; allowed: string[]; kept: string[] };
/** A tree for one citation: one Set for the whole line, or a per-citation resolver (each citation at its own date). */
type CitationTrees = Set<string> | ((path: string) => Set<string>);
class PlanCitations {
  private docs = new Docs().init();
  private cwd = '.';
  private trees = new Map<string, Set<string>>();
  private evers = new Map<string, Set<string>>();
  private intros = new Map<string, Map<string, string>>();
  constructor() {}
  /** `cwd` = the repository whose plans and history are read ('.' = this repo; a seed repo in a test). */
  init(cwd = '.'): this {
    this.cwd = cwd;
    return this;
  }
  private git(args: string[]): string {
    return Child.execFileSync('git', args, { cwd: this.cwd, encoding: 'utf8', maxBuffer: Infinity }); // no ceiling (was a fixed 256 MiB): HISTORY reads (ls-tree at a commit, log) — not the tracked working tree, so not TrackedTree's
  }
  /** Plans whose own Status line declares them open. */
  openByStatus(files = this.docs.planFiles()): string[] {
    return files.filter((f) => /\*\*Status:\s*(CURRENT|NEXT)\b/.test(readFileSync(f, 'utf8'))).sort();
  }
  /** Plans spec/index.md lists as **CURRENT** / **NEXT** — the independent witness of the open set. */
  openByIndex(index = readFileSync('spec/index.md', 'utf8')): string[] {
    return index
      .split('\n')
      .filter((l) => /\*\*(CURRENT|NEXT)\*\*/.test(l))
      .flatMap((l) => [...l.matchAll(/\]\((plans\/[^)]+\.md)\)/g)].map((m) => `spec/${m[1] ?? ''}`))
      .sort();
  }
  /** A tree as files + ancestors + (C) every suffix whose first segment is NOT a top-level name of the same tree. */
  tree(files: string[]): Set<string> {
    const top = new Set(files.map((f) => f.split('/')[0] ?? ''));
    const out = new Set<string>();
    for (const f of files) {
      const parts = f.split('/');
      out.add(f);
      for (let i = 1; i < parts.length; i++) {
        out.add(parts.slice(0, i).join('/'));
        if (!top.has(parts[i] ?? '')) out.add(parts.slice(i).join('/'));
      }
    }
    return out;
  }
  /** The tracked tree at a commit ('' = today's index), cached per commit. */
  treeAt(sha: string): Set<string> {
    const cached = this.trees.get(sha);
    if (cached) return cached;
    const files = sha === '' ? new TrackedTree().init(this.cwd).files : this.git(['ls-tree', '-r', '--name-only', sha]).split('\n').filter(Boolean); // today's index = TrackedTree's
    const t = this.tree(files);
    this.trees.set(sha, t);
    return t;
  }
  /**
   * RULING (a): every path that EXISTED at some commit after `sha` — any path touched in sha..HEAD (a path present at sha
   * already resolved there) — as the same tree() as treeAt (C suffixes + ancestors, cwd-relative like ls-tree), cached per commit.
   * '' (an uncommitted line, already judged on today's tree) has no later commits.
   */
  everAfter(sha: string): Set<string> {
    const cached = this.evers.get(sha);
    if (cached) return cached;
    const touched =
      sha === ''
        ? []
        : this.git(['log', '--relative', '--no-renames', '--format=', '--name-only', `${sha}..HEAD`])
            .split('\n')
            .filter(Boolean);
    const t = this.tree(touched);
    this.evers.set(sha, t);
    return t;
  }
  /**
   * REFINED RULING: citation -> the commit that INTRODUCED it in `file` (the earliest added diff line carrying it; the plan's
   * history followed across renames), cached per file. A citation in no commit (uncommitted) is absent -> dated '' (today).
   * A strike-in-place rewrites the line but cannot move an introduction: the citation was already introduced earlier.
   */
  introduced(file: string): Map<string, string> {
    const cached = this.intros.get(file);
    if (cached) return cached;
    const intro = new Map<string, string>();
    let sha = '';
    for (const l of this.git(['log', '--follow', '--reverse', '-p', '--format=%x00%H', '--', file]).split('\n')) {
      if (l.startsWith('\0')) sha = l.slice(1);
      else if (l.startsWith('+') && !l.startsWith('+++')) for (const p of this.docs.fileCitations(l.slice(1))) if (!intro.has(p)) intro.set(p, sha);
    }
    this.intros.set(file, intro);
    return intro;
  }
  /** The commit that wrote each line of a file (git blame) — kept only as the REFUTED method the strike seed proves wrong. */
  blame(file: string): string[] {
    return this.git(['blame', '-l', '-s', '--', file])
      .split('\n')
      .filter(Boolean)
      .map((l) => {
        const raw = (l.match(/^\^?([0-9a-f]+)/) ?? [])[1] ?? '';
        if (/^0+$/.test(raw)) return '';
        return raw.length === 40 ? raw : this.git(['rev-parse', raw]).trim();
      });
  }
  /**
   * One line against one tree -> unresolved citations: VIOLATIONS (unmarked) vs ALLOWED (blockquote / struck / asserted non-file)
   * vs KEPT (ruling a: an unmarked promise whose path is in `later`, the paths that existed after the line; DATED mode only).
   */
  classify(
    file: string,
    n: number,
    line: string,
    trees: CitationTrees,
    nonFiles: Record<string, string>,
    laters: CitationTrees = new Set(),
  ): { violations: string[]; allowed: string[]; kept: string[] } {
    const at = (t: CitationTrees, p: string): Set<string> => (t instanceof Set ? t : t(p));
    const resolves = (p: string): boolean => at(trees, p).has(p);
    const dead = this.docs.fileCitations(line).filter((p) => !resolves(p));
    if (dead.length === 0) return { violations: [], allowed: [], kept: [] };
    if (/^\s*>/.test(line)) return { violations: [], allowed: dead.map((p) => `${file}:${n} ${p} [blockquote]`), kept: [] };
    const masked = line.replace(/~~[^~]*~~/g, (m) => ' '.repeat(m.length));
    const unmarked = this.docs.fileCitations(masked).filter((p) => !resolves(p));
    const named = unmarked.filter((p) => nonFiles[`${file} ${p}`] !== undefined);
    const promised = unmarked.filter((p) => !named.includes(p));
    return {
      violations: promised.filter((p) => !at(laters, p).has(p)).map((p) => `${file}:${n} ${p}`),
      kept: promised.filter((p) => at(laters, p).has(p)).map((p) => `${file}:${n} ${p} [kept]`),
      allowed: [
        ...dead.filter((p) => !unmarked.includes(p)).map((p) => `${file}:${n} ${p} [struck]`),
        ...named.map((p) => `${file}:${n} ${p} [${nonFiles[`${file} ${p}`] ?? ''}]`),
      ],
    };
  }
  /** mode 'open' = the open plans on today's tree; 'dated' = every other plan, each line at its own commit. */
  scan(mode: 'open' | 'dated', nonFiles: Record<string, string>): PlanScan {
    const open = new Set(this.openByStatus());
    const files = this.docs.planFiles().filter((f) => open.has(f) === (mode === 'open'));
    const r: PlanScan = { checked: 0, skipped: 0, total: 0, violations: [], allowed: [], kept: [] };
    for (const file of files) {
      const intro = mode === 'dated' ? this.introduced(file) : new Map<string, string>();
      const date = (p: string): string => intro.get(p) ?? '';
      const trees = (p: string): Set<string> => this.treeAt(date(p));
      const laters = mode === 'dated' ? (p: string): Set<string> => this.everAfter(date(p)) : new Set<string>();
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          const cites = this.docs.fileCitations(line).length;
          if (cites === 0) return;
          const c = this.classify(file, i + 1, line, trees, nonFiles, laters);
          r.total += cites;
          r.skipped += c.allowed.length;
          r.violations.push(...c.violations);
          r.allowed.push(...c.allowed);
          r.kept.push(...c.kept);
        });
    }
    r.checked = r.total - r.skipped;
    r.violations.sort();
    r.allowed.sort();
    r.kept.sort();
    return r;
  }
}
/** Intentional non-files in plans, asserted exactly (ARM5's placeholder class); an unused entry is RED. */
const PLAN_NON_FILES: Record<string, string> = {
  'spec/plans/2026-09-29-spec10-eamd-ucp.md src/MOF/X.ts': 'placeholder',
  'spec/plans/2026-09-29-spec10-eamd-ucp.md src/X.ts': 'placeholder',
  'spec/plans/2026-09-30-component-model-files.md src/X.ts': 'placeholder',
  'spec/plans/2026-10-01-typed-ior.md spec/plans/2026-10-0x-typed-ior.md': 'placeholder',
  'spec/plans/2026-10-02-thinglish-target-and-spec-sweep.md MOF/M1/M1Catalog/.../M1Catalog.ts': 'placeholder',
  'spec/plans/2026-10-02-thinglish-target-and-spec-sweep.md gen/js/X.js': 'placeholder',
  'spec/plans/2026-10-06-references-by-ior.md C/latest/model/ModelDefinition.ts': 'placeholder',
  'spec/plans/2026-10-06-references-by-ior.md C/latest/src/ts/EAM/layer3/Model.ts': 'placeholder',
};

describe('ARM7 — every plan citation resolves at its TIME: open plans today, dated citations at the commit that introduced them (D+C)', () => {
  const report = (mode: string, r: PlanScan): string =>
    `ARM7 ${mode}: CHECKED ${r.checked} (of which KEPT promises ${r.kept.length}) / SKIPPED ${r.skipped} / TOTAL ${r.total}` +
    (r.allowed.length ? `\nSKIPPED (printed so none hides):\n${r.allowed.join('\n')}` : '') +
    (r.kept.length ? `\nKEPT (ruling a, printed so none hides):\n${r.kept.join('\n')}` : '');
  it('ARM7 open set is NOT self-declared: plans whose Status says CURRENT/NEXT == spec/index.md CURRENT/NEXT rows', () => {
    const p = new PlanCitations().init();
    expect(p.openByStatus().length).toBeGreaterThan(0);
    expect(p.openByStatus()).toEqual(p.openByIndex());
  });
  it('ARM7 OPEN mode: every citation in an open plan resolves on TODAY tree — CHECKED/SKIPPED/TOTAL', () => {
    const r = new PlanCitations().init().scan('open', PLAN_NON_FILES);
    console.log(report('OPEN (today)', r));
    expect(r.total).toBeGreaterThan(0);
    expect(r.violations).toEqual([]);
  });
  it('ARM7 DATED mode: every citation in a dated plan resolved AT THE COMMIT THAT INTRODUCED IT — CHECKED/SKIPPED/TOTAL', () => {
    const r = new PlanCitations().init().scan('dated', PLAN_NON_FILES);
    console.log(report('DATED (at the commit that introduced each citation)', r));
    expect(r.total).toBeGreaterThan(0);
    expect(r.violations).toEqual([]);
    const used = new Set(r.allowed.map((a) => a.replace(/:\d+ /, ' ').replace(/ \[[^\]]+\]$/, '')));
    expect(Object.keys(PLAN_NON_FILES).filter((k) => !used.has(k)), 'a PLAN_NON_FILES entry no citation uses is DEAD').toEqual([]);
  });
  it('ARM7 scope is DERIVED and complete: every *.md under spec/plans is scanned; docFiles() still excludes plans (ARM5/ARM6 unchanged)', () => {
    const onDisk = readdirSync('spec/plans', { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.md'))
      .map((f) => `spec/plans/${f}`)
      .sort();
    expect(new Docs().init().planFiles()).toEqual(onDisk);
    expect(new Docs().init().docFiles().some((f) => f.startsWith('spec/plans/'))).toBe(false);
  });
  it('ARM7 failable: an open-set mismatch differs; C resolves component-relative suffixes but never a stale top-level path', () => {
    const p = new PlanCitations().init();
    expect(p.openByIndex('| x | [**CURRENT** — a](plans/a.md) |')).not.toEqual(p.openByIndex('| x | [**CURRENT** — a](plans/a.md) |\n| y | [**NEXT** — b](plans/b.md) |'));
    const t = p.tree(['src/a/X.ts', 'C/latest/src/Y.ts']);
    expect(t.has('latest/src/Y.ts')).toBe(true); // component-relative: resolves (C)
    expect(t.has('src/Y.ts')).toBe(false); // first segment IS top-level here: never a suffix
    expect(t.has('src/a/X.ts')).toBe(true);
    const missing = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/NoSuch/latest/src/ts/EAM/layer2/NoSuch.ts';
    expect(p.classify('spec/plans/x.md', 3, `see \`${missing}\``, t, {}).violations).toEqual([`spec/plans/x.md:3 ${missing}`]);
    expect(p.classify('spec/plans/x.md', 3, `~~see \`${missing}\`~~`, t, {}).allowed).toEqual([`spec/plans/x.md:3 ${missing} [struck]`]);
  });
  it('ARM7 ruling (a) failable: a promise is KEPT only if its path existed AFTER the line; never-existed stays RED; markers still win', () => {
    const p = new PlanCitations().init();
    const t = p.tree(['src/a/X.ts']);
    const line = 'creates `src/Later.ts`';
    const later = p.tree(['src/Later.ts']);
    expect(p.classify('spec/plans/x.md', 4, line, t, {}, later)).toEqual({ violations: [], allowed: [], kept: ['spec/plans/x.md:4 src/Later.ts [kept]'] });
    expect(p.classify('spec/plans/x.md', 4, line, t, {}, p.tree(['src/Other.ts'])).violations).toEqual(['spec/plans/x.md:4 src/Later.ts']);
    expect(p.classify('spec/plans/x.md', 4, line, t, {}).violations).toEqual(['spec/plans/x.md:4 src/Later.ts']); // OPEN mode: no promise
    expect(p.classify('spec/plans/x.md', 4, `~~${line}~~`, t, {}, later)).toEqual({ violations: [], allowed: ['spec/plans/x.md:4 src/Later.ts [struck]'], kept: [] });
    expect(p.everAfter('').size).toBe(0); // an uncommitted line has no later commits
    const head = Child.execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    expect(p.everAfter(head).size).toBe(0); // nothing exists "after" HEAD
  });
  it('ARM7 refined ruling failable (oopPO strike seed): striking ONE citation on a multi-citation line moves no sibling verdict', () => {
    const seed = new Scratch().at(import.meta.url).fixture('arm7-strike-seed'); // the scratch law's owner: fixed name, wiped + recreated
    const git = (...a: string[]): string => Child.execFileSync('git', ['-c', 'user.name=seed', '-c', 'user.email=seed@local', ...a], { cwd: seed, encoding: 'utf8' });
    const plan = 'spec/plans/p.md';
    mkdirSync(`${seed}/spec/plans`, { recursive: true });
    mkdirSync(`${seed}/src`, { recursive: true });
    try {
      git('init', '-q');
      writeFileSync(`${seed}/src/Y.ts`, ''); // a citation needs a '/' (ARM5 fileCitations)
      writeFileSync(`${seed}/${plan}`, 'see `src/X.ts`, `src/Y.ts` and `src/Z.ts`\n'); // c1: Y exists; X and Z never will
      git('add', '-A');
      git('commit', '-q', '-m', 'c1 write the line');
      const c1 = git('rev-parse', 'HEAD').trim();
      rmSync(`${seed}/src/Y.ts`);
      git('add', '-A');
      git('commit', '-q', '-m', 'c2 delete Y (it was true WHEN WRITTEN)');
      writeFileSync(`${seed}/${plan}`, 'see ~~`src/X.ts`~~, `src/Y.ts` and `src/Z.ts`\n');
      git('add', '-A');
      git('commit', '-q', '-m', 'c3 strike X in place (house law)');
      const p = new PlanCitations().init(seed);
      const intro = p.introduced(plan);
      expect([intro.get('src/X.ts'), intro.get('src/Y.ts'), intro.get('src/Z.ts')]).toEqual([c1, c1, c1]); // the strike dates nothing
      const date = (q: string): string => intro.get(q) ?? '';
      const line = readFileSync(`${seed}/${plan}`, 'utf8').split('\n')[0] ?? '';
      expect(p.classify(plan, 1, line, (q) => p.treeAt(date(q)), {}, (q) => p.everAfter(date(q)))).toEqual({
        violations: [`${plan}:1 src/Z.ts`], // dead WHEN WRITTEN: still RED — the refinement is not a pardon
        allowed: [`${plan}:1 src/X.ts [struck]`],
        kept: [],
      }); // Y judged at c1, where it existed: no verdict for it at all
      const blamed = p.blame(plan)[0] ?? '';
      expect(blamed).not.toBe(c1); // line blame moved the WHOLE line to the strike commit ...
      expect(p.classify(plan, 1, line, p.treeAt(blamed), {}, p.everAfter(blamed)).violations).toEqual([`${plan}:1 src/Y.ts`, `${plan}:1 src/Z.ts`]); // ... and false-REDs sibling Y (the refuted method)
    } finally {
      rmSync(seed, { recursive: true, force: true }); // a clone-shaped folder is never pruned by others: its owner removes it
    }
  });
});
