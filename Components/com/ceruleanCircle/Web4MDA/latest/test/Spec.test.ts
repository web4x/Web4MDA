import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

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
}

describe('spec + README stay TRUE by construction (doc-rot gate — derived from disk, never a hard list)', () => {
  it('ARM1: every spec/ file except index.md is referenced by spec/index.md', () => {
    expect(new Docs().init().unreferencedSpecs()).toEqual([]);
  });
  it('ARM1 is failable: a spec the index never names is REPORTED (derived, not a hard list)', () => {
    expect(new Docs().init().unreferencedSpecs('references only mof.md and ucp.md', ['mof.md', 'ucp.md', 'PHANTOM.md', 'index.md'])).toEqual(['PHANTOM.md']);
  });
  it('ARM2: README points at spec/index.md, so it never duplicates a list that rots', () => {
    expect(readFileSync('README.md', 'utf8')).toContain('spec/index.md');
  });
  it('ARM2 is failable: a README that never links the index is REPORTED', () => {
    expect('a README that inlines the rules and never links the index').not.toContain('spec/index.md');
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
});

/**
 * ARM4 — the README State table as EVIDENCE, every claim derivable from disk (never a hand list).
 * Only the State cell is read: that is where each row cites its evidence in backticks.
 * BUILT row: every cited class resolves to exactly one src/**\/Name.ts, every cited src/gen/spec path and test exists,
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
        if (e.isDirectory()) walk(p);
        else if (e.name.endsWith('.ts') && !p.includes('/latest/test/')) index.set(e.name.slice(0, -3), [...(index.get(e.name.slice(0, -3)) ?? []), p]);
      }
    };
    walk('Components');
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
      const tests = tokens.filter((t) => /^test\/.+\.test\.ts$/.test(t) || /^Components\/.+\/latest\/test\/.+\.test\.ts$/.test(t)); // AC4b: a gate lives in its component's latest/test/
      const paths = tokens.filter((t) => /^(src|Components|gen|spec)\//.test(t) && !tests.includes(t)); // AC4: Components/ is the source tree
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
        const artifactPaths = paths.filter((p) => /^(src|Components)\/.+\.ts$/.test(p)); // AC4: the source tree is Components/ (a legacy src/ citation is still checked)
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
  it('ARM4: every State row checks out against src/, gen/, spec/ and test/ — report CHECKED/SKIPPED/TOTAL', () => {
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
    const r = new StatusTable().init().check(table('| x | **specified only — not built** — `spec/once.md`; no `Components/com/ceruleanCircle/Web4MDA/OoshUnit/latest/src/ts/EAM/layer2/OoshUnit.ts` yet |'));
    expect(r.violations).toContain('[x] artifact path Components/com/ceruleanCircle/Web4MDA/OoshUnit/latest/src/ts/EAM/layer2/OoshUnit.ts EXISTS but the row says specified only');
  });
  it('ARM4 failable (3): a BUILT row whose cited test exists but does not import the class is RED (built is not gated)', () => {
    const r = new StatusTable().init().check(table('| x | **built and gated** — `OoshUnit`; gate `Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/test/M1Graph.test.ts` |'));
    expect(r.violations).toContain('[x] class OoshUnit is imported by no cited test');
    expect(r.violations).toContain('[x] test Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/test/M1Graph.test.ts imports no cited class');
  });
});
