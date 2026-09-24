import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * The docs on disk — which spec files exist, what the index references, which npm scripts the README names.
 * Every answer is DERIVED from disk (readdirSync / readFileSync / package.json), never a hard-coded list, so a
 * doc cannot rot silently: a new spec the index forgets, a README that stops pointing at the index, or a README
 * that advertises an npm script package.json does not define all surface here as a failing set.
 */
class Docs {
  constructor() {}
  init(): this {
    return this;
  }
  /** spec/ files (except index.md) that spec/index.md does NOT reference — a forgotten spec shows up here. */
  unreferencedSpecs(indexText = readFileSync('spec/index.md', 'utf8'), files = readdirSync('spec')): string[] {
    return files.filter((f) => f.endsWith('.md') && f !== 'index.md' && !indexText.includes(f)).sort();
  }
  /** the npm SCRIPTS the README invokes — `npm run X` and the lifecycle aliases; never `npm install`/`ci`. */
  readmeScripts(readme = readFileSync('README.md', 'utf8')): string[] {
    const names = new Set<string>();
    for (const m of readme.matchAll(/npm run ([\w:-]+)/g)) names.add(m[1] ?? '');
    for (const m of readme.matchAll(/npm (test|start|stop|restart)\b/g)) names.add(m[1] ?? '');
    return [...names].sort();
  }
  /** the script names package.json actually defines. */
  packageScripts(pkg = readFileSync('package.json', 'utf8')): string[] {
    return Object.keys((JSON.parse(pkg) as { scripts?: Record<string, string> }).scripts ?? {}).sort();
  }
  /** README npm-script mentions absent from package.json — the phantom-script rot shows up here. */
  phantomScripts(readme?: string, pkg?: string): string[] {
    const defined = this.packageScripts(pkg);
    return this.readmeScripts(readme).filter((s) => !defined.includes(s)).sort();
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
  it('ARM3: every npm script the README names EXISTS in package.json (the phantom-scripts defect, made unrepeatable)', () => {
    expect(new Docs().init().phantomScripts()).toEqual([]);
  });
  it('ARM3 is failable: a README npm-script absent from package.json is REPORTED', () => {
    expect(new Docs().init().phantomScripts('build it with `npm run build`, then `npm start`', '{"scripts":{"start":"x"}}')).toEqual(['build']);
  });
});
