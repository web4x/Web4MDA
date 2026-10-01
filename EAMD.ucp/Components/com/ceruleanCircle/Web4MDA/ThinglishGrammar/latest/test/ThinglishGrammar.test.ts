import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { ThinglishGrammar } from '../src/ts/EAM/layer2/ThinglishGrammar.js';
import { Version } from '../../../Version/latest/src/ts/EAM/layer2/Version.js';
import { Namespace } from '../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';

/** The ```ebnf blocks of a spec text — derived from the document, never copied into the test. */
class EbnfBlocks {
  private text = '';
  constructor() {}
  init(text: string): this {
    this.text = text;
    return this;
  }
  get all(): string[] {
    return [...this.text.matchAll(/^```ebnf\n([\s\S]*?)\n```$/gm)].map((m) => m[1] ?? '');
  }
}

describe('ThinglishGrammar — the grammar of record (spec/thinglish.md, spec 13 S2)', () => {
  const spec = readFileSync('spec/thinglish.md', 'utf8');

  it('has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(ThinglishGrammar)).toEqual([]);
  });

  it('SC8 — ONE source: the model attribute ebnf EQUALS the one ```ebnf block of spec/thinglish.md', () => {
    const blocks = new EbnfBlocks().init(spec).all;
    expect(blocks).toHaveLength(1); // exactly one grammar of record in the spec
    expect(new ThinglishGrammar().init().ebnf).toBe(blocks[0]);
    expect(new ThinglishGrammar().init().ebnf).toContain('unit         = namespace'); // non-vacuous: the real grammar, not ''
  });

  it('SC8 is failable: a DRIFT in the spec block (or in the model) no longer equals (seed -> RED)', () => {
    const grammar = new ThinglishGrammar().init().ebnf;
    const drifted = spec.replace('collection   = "collection"', 'collection   = "kollection"'); // the seed, in the SPEC
    expect(drifted).not.toBe(spec);
    expect(new EbnfBlocks().init(drifted).all[0]).not.toBe(grammar);
    expect(grammar.replace('relationship = ', 'relation = ')).not.toBe(new EbnfBlocks().init(spec).all[0]); // the seed, in the MODEL
  });
});

/**
 * The keyword table of spec/thinglish.md (Tron's ruling rows), DERIVED from the document — the rows under the
 * `| Keyword | M3 element |` header — never copied into the test. Per row: its keywords (every backticked word of the
 * first cell), then its ruling: OPEN (held), INSTANCES of `Version` (version values), an INSTANCE of an existing
 * UcpComponent (a keyword whose values are instances of that M1 component — Tron 2026-10-01: `namespace` → `Namespace`),
 * or its first M3 element.
 * Struck text (~~…~~) is history and ignored.
 */
class KeywordTable {
  private rows: Array<{ keywords: string[]; ruling: string }> = [];
  constructor() {}
  init(spec: string): this {
    const table = /^\| Keyword \| M3 element \|[^\n]*\n\|[-| ]+\|\n((?:\|[^\n]*\n)+)/m.exec(spec)?.[1] ?? '';
    this.rows = table
      .split('\n')
      .filter((l) => l.startsWith('|'))
      .map((l) => {
        const cells = l.split('|');
        return { keywords: [...(cells[1] ?? '').matchAll(/`([a-z]+)`/g)].map((k) => k[1] ?? ''), ruling: (cells[2] ?? '').replace(/~~[\s\S]*?~~/g, '') };
      });
    return this;
  }
  private kind(ruling: string): 'open' | 'version' | 'instance' | 'element' {
    if (/\bOPEN\b/.test(ruling)) return 'open';
    if (/INSTANCES of the `Version`/i.test(ruling)) return 'version';
    return /INSTANCE of the existing `[A-Z]\w*` UcpComponent/.test(ruling) ? 'instance' : 'element';
  }
  /** keyword → the M1 component whose instances it introduces (rows ruled INSTANCE of the existing `X` UcpComponent). */
  get instances(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const r of this.rows.filter((x) => this.kind(x.ruling) === 'instance'))
      for (const k of r.keywords) out[k] = /INSTANCE of the existing `([A-Z]\w*)` UcpComponent/.exec(r.ruling)?.[1] ?? '';
    return out;
  }
  get open(): string[] {
    return this.rows.filter((r) => this.kind(r.ruling) === 'open').flatMap((r) => r.keywords).sort();
  }
  get versions(): string[] {
    return this.rows.filter((r) => this.kind(r.ruling) === 'version').flatMap((r) => r.keywords).sort();
  }
  get elements(): Record<string, string> {
    const out: Record<string, string> = {};
    for (const r of this.rows.filter((x) => this.kind(x.ruling) === 'element')) for (const k of r.keywords) out[k] = /M3[A-Za-z]+/.exec(r.ruling)?.[0] ?? '';
    return out;
  }
}

/** The grammar answers instances of component X via `xOf(value)` — `versionOf` is the precedent (Version.named). */
function ofMethod(component: string): string {
  return `${component.charAt(0).toLowerCase()}${component.slice(1)}Of`;
}

/** The grammar's declared keyword → component map (`ThinglishGrammar.instances`); absent = none declared. */
function declaredInstances(grammar: object): Record<string, string> {
  return (Reflect.get(grammar, 'instances') as Record<string, string> | undefined) ?? {};
}

/** The component classes the gate can check `instanceof` against — import plumbing only; WHICH keyword → WHICH component comes from the spec table. */
const COMPONENTS: Record<string, abstract new () => object> = { Version, Namespace };

describe('ThinglishGrammar — SC8 clause 2: every keyword maps to an M3 element (Tron 2026-10-01 ruling) — oopTester gate', () => {
  const grammar = new ThinglishGrammar().init();
  const table = new KeywordTable().init(readFileSync('spec/thinglish.md', 'utf8'));

  it('SC8 clause 2: EVERY derived keyword is EXACTLY one of — mapped to the M3 element the spec table rules, or held OPEN; CHECKED/SKIPPED/TOTAL, SKIPPED 0', () => {
    const keywords = grammar.keywords;
    expect(keywords.length, 'SC8 clause 2: no derived keyword — a check over nothing proves nothing').toBeGreaterThan(0);
    let checked = 0;
    for (const k of keywords) {
      const element = grammar.elementOf(k) as { name?: string } | undefined;
      const instance = k in declaredInstances(grammar);
      const states = [element === undefined ? '' : 'mapped', k in grammar.held ? 'held' : '', instance ? 'instance' : ''].filter((x) => x !== '');
      expect(states, `SC8 clause 2: keyword '${k}' must be EXACTLY one of mapped / held / instance-of-component (unmapped keyword)`).toHaveLength(1);
      if (element !== undefined) expect(element.name, `SC8 clause 2: '${k}' maps to ${element.name ?? '?'}; the spec table rules ${table.elements[k] ?? 'nothing'}`).toBe(table.elements[k]);
      checked++;
    }
    expect({ checked, skipped: keywords.length - checked, total: keywords.length }, `SC8 clause 2 keywords CHECKED ${checked} / SKIPPED ${keywords.length - checked} / TOTAL ${keywords.length}`).toEqual({ checked: keywords.length, skipped: 0, total: keywords.length });
  });

  it('SC8 clause 2: the grammar\'s declared instances == EXACTLY the spec table\'s rows ruled INSTANCE of a component (keyword → component name)', () => {
    expect(declaredInstances(grammar), 'SC8 clause 2: ThinglishGrammar.instances differs from the INSTANCE rows of spec/thinglish.md').toEqual(table.instances);
  });

  it('SC8 clause 2: held == EXACTLY the spec table\'s OPEN rows — no keyword is parked as held without Tron\'s open row', () => {
    expect(Object.keys(grammar.held).sort(), 'SC8 clause 2: held differs from the OPEN rows of spec/thinglish.md').toEqual(table.open);
  });

  it('SC8 clause 2: every derived keyword is DOCUMENTED in the spec keyword table (mapped or OPEN) — an undocumented keyword is RED', () => {
    for (const k of grammar.keywords) expect(k in table.elements || table.open.includes(k) || k in table.instances, `SC8 clause 2: keyword '${k}' has no row in the spec keyword table`).toBe(true);
  });

  it('SC8 clause 2 (AMENDED, Tron): the version values are DERIVED from the version production, equal the rows ruled INSTANCES of Version, are never keywords, and each is a Version NAMED by its value', () => {
    const values = grammar.versionValues;
    expect(values.length, 'SC8 clause 2: no version value derived').toBeGreaterThan(0);
    expect([...values].sort(), 'SC8 clause 2: the version production differs from the spec rows ruled INSTANCES of Version').toEqual(table.versions);
    for (const v of values) {
      expect(grammar.keywords, `SC8 clause 2: version value '${v}' must not also be a keyword`).not.toContain(v);
      const version = grammar.versionOf(v);
      expect(version, `SC8 clause 2: '${v}' is not an instance of Version`).toBeInstanceOf(Version);
      expect(version.name, `SC8 clause 2: versionOf('${v}') is a Version named '${version.name}'`).toBe(v); // non-vacuous: Version.named builds a Version for ANY tag
    }
  });
  it('SC8 clause 2 (AMENDED, Tron: namespace → instances of the existing Namespace UcpComponent): every keyword ruled INSTANCE of a component is a keyword, maps to NO M3 element, is not held, and the grammar answers instances of exactly that component', () => {
    const ruled = Object.entries(table.instances);
    expect(ruled.length, 'SC8 clause 2: the spec table rules no keyword as INSTANCE of a component — the namespace ruling is missing').toBeGreaterThan(0);
    for (const [k, component] of ruled) {
      expect(grammar.keywords, `SC8 clause 2: '${k}' is ruled INSTANCE of ${component} but is not a derived keyword`).toContain(k);
      expect(grammar.elementOf(k), `SC8 clause 2: '${k}' is ruled 'none directly' (instances of ${component}) but maps to an M3 element`).toBeUndefined();
      expect(Object.keys(grammar.held), `SC8 clause 2: '${k}' is ruled — it must not be held`).not.toContain(k);
      const cls = COMPONENTS[component];
      expect(cls, `SC8 clause 2: the spec rules '${k}' → ${component}, which this gate cannot check — add its import to COMPONENTS`).toBeDefined();
      const of = Reflect.get(grammar, ofMethod(component)) as ((value: string) => { name: string }) | undefined;
      expect(typeof of, `SC8 clause 2: ThinglishGrammar has no ${ofMethod(component)}(value) answering instances of ${component}`).toBe('function');
      const sample = 'com.oopTester.Probe';
      const made = (of as (value: string) => { name: string }).call(grammar, sample);
      expect(made, `SC8 clause 2: ${ofMethod(component)}('${sample}') is not an instance of ${component}`).toBeInstanceOf(cls as abstract new () => object);
      // EXACT class: Version extends Namespace, so instanceof alone would accept a Version for a Namespace (measured fail-open).
      expect(Object.getPrototypeOf(made), `SC8 clause 2: ${ofMethod(component)}('${sample}') is a ${(made as object).constructor.name}, not exactly a ${component}`).toBe((cls as abstract new () => object).prototype);
      expect(made.name, `SC8 clause 2: ${ofMethod(component)}('${sample}') built '${made.name}' — not the declared leaf`).toBe('Probe'); // non-vacuous
    }
  });
});
