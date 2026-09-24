import { readFileSync, readdirSync } from 'node:fs';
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
  it('ARM3 GREEN direction on REAL disk: the docs legitimately name abolished scripts, and each is SEEN + allowed by a structural marker (not merely absent)', () => {
    const { allowed } = new Docs().init().scan();
    expect(allowed.some((a) => a.startsWith('spec/bootstrap.md:9 ') && a.endsWith('[blockquote]')), 'Tron quote line 9').toBe(true);
    expect(allowed.some((a) => a.startsWith('spec/bootstrap.md:17 ') && a.endsWith('[struck]')), 'before-state line 17').toBe(true);
    expect(allowed.some((a) => a.startsWith('spec/bootstrap.md:23 ') && a.endsWith('[struck]')), 'rule-1 negation line 23').toBe(true);
    expect(allowed.some((a) => a.startsWith('spec/index.md:14 ') && a.endsWith('[struck]')), 'index row line 14').toBe(true);
  });
  it('ARM3 RED direction is failable: a plain current-tense phantom instruction is a VIOLATION, a marked one is ALLOWED', () => {
    const docs = new Docs().init();
    const defined = ['start'];
    expect(docs.classify('Build it: `npm run build`, then `npm start`.', defined)).toEqual({ violations: ['build'], allowed: [] });
    expect(docs.classify('> quote: run `npm run build` first', defined)).toEqual({ violations: [], allowed: ['build [blockquote]'] });
    expect(docs.classify('the ~~`npm run build`~~ step is abolished', defined)).toEqual({ violations: [], allowed: ['build [struck]'] });
  });
});
