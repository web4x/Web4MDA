import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { ThinglishGrammar } from '../src/ts/EAM/layer2/ThinglishGrammar.js';
import { Version } from '../../../Version/latest/src/ts/EAM/layer2/Version.js';
import { Namespace } from '../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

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
    expect(new ThinglishGrammar().init().ebnf).toMatch(/^unit\s+= namespace\b/m); // non-vacuous: the real grammar, not '' (alignment-independent — the EBNF is re-aligned when productions are added)
  });

  it('SC8 is failable: a DRIFT in the spec block (or in the model) no longer equals (seed -> RED)', () => {
    const grammar = new ThinglishGrammar().init().ebnf;
    const drifted = spec.replace(/^(collection\s+= )"collection"/m, '$1"kollection"'); // the seed, in the SPEC (alignment-independent)
    expect(drifted).not.toBe(spec);
    expect(new EbnfBlocks().init(drifted).all[0]).not.toBe(grammar);
    const seededModel = grammar.replace(/^relationship(\s+)= /m, 'relation$1= ');
    expect(seededModel, 'SC8 is failable: the MODEL seed did not apply — a no-op seed proves nothing').not.toBe(grammar);
    expect(seededModel).not.toBe(new EbnfBlocks().init(spec).all[0]); // the seed, in the MODEL
  });
});

/**
 * The keyword table of spec/thinglish.md (Tron's ruling rows), DERIVED from the document — the rows under the
 * `| Keyword | M3 element |` header — never copied into the test. Per row: its keywords (every backticked word of the
 * first cell), then its ruling: OPEN (held), INSTANCES of `Version` (version values), an INSTANCE of an existing
 * UcpComponent (a keyword whose values are instances of that M1 component — Tron 2026-10-01: `namespace` → `Namespace`),
 * an ATTRIBUTE of existing M3 element(s) (Tron 2026-10-02: modifiers are grammar keywords — a modifier maps to an
 * attribute of an existing M3 element, never to a new one), or its first M3 element.
 * Struck text (~~…~~) is history and ignored.
 */
class KeywordTable {
  private rows: Array<{ keywords: string[]; struck: string[]; ruling: string; model: string }> = [];
  constructor() {}
  init(spec: string): this {
    const table = /^\| Keyword \| M3 element \|[^\n]*\n\|[-| ]+\|\n((?:\|[^\n]*\n)+)/m.exec(spec)?.[1] ?? '';
    const names = (cell: string): string[] => [...cell.matchAll(/`([A-Za-z]+)`/g)].map((k) => k[1] ?? ''); // camelCase keywords too (`containedBy`, `instanceOf`)
    this.rows = table
      .split('\n')
      .filter((l) => l.startsWith('|'))
      .map((l) => {
        const cells = l.split('|');
        const cell = cells[1] ?? '';
        return {
          keywords: names(cell.replace(/~~[\s\S]*?~~/g, '')), // LIVE keywords only — a struck keyword is never read as live (oopPO SC8 gap, 2026-10-02)
          struck: [...cell.matchAll(/~~([\s\S]*?)~~/g)].flatMap((m) => names(m[1] ?? '')),
          ruling: (cells[2] ?? '').replace(/~~[\s\S]*?~~/g, ''),
          model: /`(\w+Model)`/.exec(cells[3] ?? '')?.[1] ?? '',
        };
      });
    return this;
  }
  /** Keywords STRUCK inside a keyword cell, by name — must be EMPTY: struck history belongs in the ruling cell, never in the cell SC8 reads keywords from. */
  get struckInKeywordCells(): string[] {
    return this.rows.flatMap((r) => r.struck).sort();
  }
  private kind(ruling: string): 'open' | 'version' | 'instance' | 'attribute' | 'element' {
    if (/\bOPEN\b/.test(ruling)) return 'open';
    if (/an ATTRIBUTE of/.test(ruling)) return 'attribute';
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
  /**
   * keyword → the (M3 element, model) pairs whose ATTRIBUTE it is — rows ruled "an ATTRIBUTE of **M3X**", each resolved on
   * the model ITS OWN row names (col 3); merged over rows (`abstract` sits on M3Class AND M3Method, per member kind — G1).
   */
  get attributes(): Record<string, Array<{ element: string; model: string }>> {
    const out: Record<string, Array<{ element: string; model: string }>> = {};
    for (const r of this.rows.filter((x) => this.kind(x.ruling) === 'attribute')) {
      const element = /\*\*(M3[A-Za-z]+)\*\*/.exec(r.ruling)?.[1] ?? '';
      for (const k of r.keywords) out[k] = [...(out[k] ?? []), { element, model: r.model }];
    }
    return out;
  }
  /** "M3X:XModel" pairings the table's own ELEMENT rows give (col 2 element, col 3 `XModel`) — an attribute row must agree. */
  get elementModels(): string[] {
    return [...new Set(this.rows.filter((x) => this.kind(x.ruling) === 'element' && x.model !== '').map((r) => `${/M3[A-Za-z]+/.exec(r.ruling)?.[0] ?? ''}:${r.model}`))];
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

/**
 * The HELD table of spec/thinglish.md (plan of record G5): model facts the grammar does NOT express — not rendered, not
 * invented, never mapped by a keyword. Rows under `| Model fact | Why held |`, the first backticked token of each row:
 * `XModel` (a whole catalogued class) or `XModel.attr` (one attribute of it). DERIVED from the document.
 */
class HeldTable {
  private facts: string[] = [];
  constructor() {}
  init(spec: string): this {
    const table = /^\| Model fact \| Why held \|[^\n]*\n\|[-| ]+\|\n((?:\|[^\n]*\n)+)/m.exec(spec)?.[1] ?? '';
    this.facts = table
      .split('\n')
      .filter((l) => l.startsWith('|'))
      .map((l) => /`([A-Za-z]+(?:\.[A-Za-z]+)?)`/.exec(l.split('|')[1] ?? '')?.[1] ?? '')
      .filter((f) => f !== '');
    return this;
  }
  get all(): string[] {
    return this.facts;
  }
}

/** Does a held fact EXIST in the catalog — `XModel` a catalogued class, `XModel.attr` an attribute of it? (a stale held row is RED) */
function existsInCatalog(fact: string): boolean {
  const [model, attribute] = fact.split('.');
  const cls = new M1Catalog().init().classes().find((c) => c.name === model);
  return cls !== undefined && (attribute === undefined || cls.attributes.some((a) => a.name === attribute));
}

/**
 * Which ATTRIBUTE of a catalogued model a modifier keyword sets — GROUND TRUTH from the catalog, never a hand list:
 * an attribute named exactly the keyword (`redefines`), or `is<Keyword>` (`isAbstract`), or one whose declared type is a
 * union literal holding the keyword (`visibility: 'public' | 'protected' | 'private'`). '' = the model cannot hold it.
 */
function attributeFor(keyword: string, model: string): string {
  const cls = new M1Catalog().init().classes().find((c) => c.name === model);
  const attributes = cls?.attributes ?? [];
  const is = `is${keyword.charAt(0).toUpperCase()}${keyword.slice(1)}`;
  return (
    attributes.find((a) => a.name === keyword)?.name ??
    attributes.find((a) => a.name === is)?.name ??
    attributes.find((a) => new RegExp(`'${keyword}'`).test(a.type ?? ''))?.name ??
    ''
  );
}

/** The grammar's declared modifier map (`ThinglishGrammar.modifiers`: keyword → ['M3X.attribute', …]); absent = none declared. */
function declaredModifiers(grammar: object): Record<string, string[]> {
  return (Reflect.get(grammar, 'modifiers') as Record<string, string[]> | undefined) ?? {};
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
      const modifier = k in declaredModifiers(grammar);
      const states = [element === undefined ? '' : 'mapped', k in grammar.held ? 'held' : '', instance ? 'instance' : '', modifier ? 'modifier' : ''].filter((x) => x !== '');
      expect(states, `SC8 clause 2: keyword '${k}' must be EXACTLY one of mapped / held / instance-of-component / modifier (unmapped keyword)`).toHaveLength(1);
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

  it('SC8 clause 2: NO struck span inside a keyword cell (struck history belongs in the ruling cell) — a struck keyword is RED by name, never read as live', () => {
    expect(table.struckInKeywordCells, 'SC8: a keyword cell carries a struck keyword — move the history into the ruling cell').toEqual([]);
    const seeded = new KeywordTable().init(['| Keyword | M3 element | Model |', '|---|---|---|', '| `abstract` ~~/ `entry`~~ (class) | an ATTRIBUTE of **M3Class** | `ClassModel` |', ''].join('\n'));
    expect(seeded.struckInKeywordCells, 'seed: the struck keyword is named').toEqual(['entry']);
    expect(seeded.attributes, 'seed: the struck keyword is NOT read as live').not.toHaveProperty('entry');
    expect(seeded.attributes).toHaveProperty('abstract');
  });

  it('SC8 clause 2: every derived keyword is DOCUMENTED in the spec keyword table (mapped or OPEN) — an undocumented keyword is RED', () => {
    for (const k of grammar.keywords) expect(k in table.elements || table.open.includes(k) || k in table.instances || k in table.attributes, `SC8 clause 2: keyword '${k}' has no row in the spec keyword table`).toBe(true);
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

  it('SC8 clause 2 (plan of record G1 + G4, Tron-approved 2026-10-02): every MODIFIER / KIND keyword is a derived keyword, maps to NO M3 element, and resolves to an attribute of the catalog model of EVERY element its rows name (per member kind) — CHECKED/SKIPPED/TOTAL, SKIPPED 0', () => {
    const ruled = Object.entries(table.attributes);
    expect(ruled.length, 'SC8 modifiers: the spec table rules no keyword as an ATTRIBUTE of an M3 element — the modifier / kind rows are missing').toBeGreaterThan(0);
    const unresolved: string[] = [];
    let checked = 0;
    let total = 0;
    for (const [k, elements] of ruled) {
      expect(grammar.keywords, `SC8 modifiers: '${k}' is ruled an attribute of ${elements.map((p) => p.element).join('/')} but is not a derived keyword of the grammar`).toContain(k);
      expect(grammar.elementOf(k), `SC8 modifiers: '${k}' maps to an M3 ELEMENT — a modifier / kind keyword is an attribute of an existing element, never an element`).toBeUndefined();
      for (const { element: e, model: m } of elements) {
        expect([e !== '', m !== ''], `SC8 modifiers: the row ruling '${k}' names no M3 element or no model (col 3)`).toEqual([true, true]);
        expect(table.elementModels, `SC8 modifiers: the row ruling '${k}' pairs ${e} with ${m} — the table's element rows never pair them (a spec typo would propagate into the model)`).toContain(`${e}:${m}`);
        total++;
        if (attributeFor(k, m) === '') unresolved.push(`${k}@${e}(${m})`);
        else checked++;
      }
    }
    console.log(`SC8 modifiers: ${ruled.length} keywords · (keyword, element) pairs CHECKED ${checked} / SKIPPED ${unresolved.length} / TOTAL ${total}`);
    expect(unresolved, 'SC8 modifiers: a ruled (keyword, element) pair names an attribute the catalog model does NOT hold — the keyword would map to nothing that exists').toEqual([]);
  });

  it('SC8 clause 2: the grammar\'s declared modifiers == EXACTLY the derived map — keyword → [M3X.attribute] over the spec rows × the catalog models (sorted)', () => {
    const expected: Record<string, string[]> = {};
    for (const [k, elements] of Object.entries(table.attributes))
      expected[k] = [...new Set(elements.map(({ element: e, model: m }) => ({ e, a: attributeFor(k, m) })).filter((p) => p.a !== '').map((p) => `${p.e}.${p.a}`))].sort();
    const declared = Object.fromEntries(Object.entries(declaredModifiers(grammar)).map(([k, v]) => [k, [...v].sort()]));
    expect(declared, 'SC8 modifiers: ThinglishGrammar.modifiers differs from the ATTRIBUTE rows of spec/thinglish.md resolved on the catalog').toEqual(expected);
  });

  it('SC8 clause 2 (plan of record G5): every HELD model fact EXISTS in the catalog, is NOT a keyword row, and NO keyword or declared mapping reaches it — held, never mapped', () => {
    const held = new HeldTable().init(readFileSync('spec/thinglish.md', 'utf8')).all;
    expect(held.length, 'SC8 held: the spec has no HELD table — G5 (type aliases + type-only imports) is missing').toBeGreaterThan(0);
    console.log(`SC8 held: ${held.join(', ')}`);
    for (const fact of held) {
      expect(existsInCatalog(fact), `SC8 held: '${fact}' is held but is NOT a catalogued model fact — a stale held row`).toBe(true);
      const [model, attribute] = fact.split('.');
      const reached = [
        ...Object.entries(declaredModifiers(grammar)).flatMap(([k, targets]) => targets.filter((t) => (attribute === undefined ? t.startsWith(`${model}.`) : t.endsWith(`.${attribute}`))).map((t) => `${k}→${t}`)),
        ...Object.entries(table.attributes).flatMap(([k, pairs]) => pairs.filter((p) => p.model === model && (attribute === undefined || attributeFor(k, p.model) === attribute)).map((p) => `${k}→${p.element}(${p.model})`)),
      ];
      expect(reached, `SC8 held: '${fact}' is HELD but a keyword maps to it`).toEqual([]);
    }
  });

  it('SC8 modifiers is failable: the catalog resolver finds NOTHING for an unknown keyword or a model without the attribute, and reaches visibility ONLY through its union literal', () => {
    expect(attributeFor('volatile', 'MethodModel'), 'resolver invents an attribute for an unknown keyword').toBe('');
    expect(attributeFor('async', 'AttributeModel'), 'resolver finds isAsync on a model that has none').toBe('');
    expect([attributeFor('private', 'MethodModel'), attributeFor('protected', 'AttributeModel')], 'resolver misses the union-literal path').toEqual(['visibility', 'visibility']);
    expect([attributeFor('redefines', 'RelationshipModel'), attributeFor('entry', 'ClassModel')], 'resolver misses the exact / is<K> paths').toEqual(['redefines', 'isEntry']);
    expect(attributeFor('abstract', 'NoSuchModel'), 'resolver answers for a model the catalog does not hold').toBe('');
    expect([attributeFor('readonly', 'AttributeModel'), attributeFor('instanceOf', 'RelationshipModel'), attributeFor('readonly', 'MethodModel')], 'resolver misses isReadonly / the kind union, or finds isReadonly on MethodModel').toEqual(['isReadonly', 'kind', '']);
    expect([existsInCatalog('ImportModel.isTypeOnly'), existsInCatalog('ImportModel.isTypeOnlyX'), existsInCatalog('NoSuchModel')], 'held-fact existence check is vacuous').toEqual([true, false, false]);
  });
});

describe('ThinglishGrammar — Q-a: `null` is a VALUE literal (ECMAScript NullLiteral), never a keyword (R3, oopPO 2026-10-14)', () => {
  it('the grammar of record declares a relationship as `type , [ "|" , "null" ]`; null is a value literal, NOT a keyword; real keywords stay', () => {
    const grammar = new ThinglishGrammar().init();
    expect(grammar.ebnf).toMatch(/^relationship\s+= "relationship" , name , ":" , type , \[ "\|" , "null" \]/m);
    expect(grammar.valueLiterals).toEqual(['null']);
    expect(grammar.keywords).not.toContain('null');
    for (const k of ['relationship', 'collection']) expect(grammar.keywords, k).toContain(k); // non-vacuous: the derivation still yields keywords
  });

  it('is failable and DERIVED from the union bar: a seeded alternative after `"|" ,` is excluded, the same token without the bar stays a keyword (seed -> RED)', () => {
    const union = new ThinglishGrammar().init({ name: 'Seed', ebnf: 'a = "alpha" , type , [ "|" , "nothing" ] ;', elements: {}, held: {}, instances: {} });
    expect(union.valueLiterals).toEqual(['nothing']);
    expect(union.keywords).toEqual(['alpha']);
    const bare = new ThinglishGrammar().init({ name: 'Seed', ebnf: 'a = "alpha" , type , [ "nothing" ] ;', elements: {}, held: {}, instances: {} });
    expect(bare.valueLiterals).toEqual([]);
    expect(bare.keywords).toEqual(['alpha', 'nothing']); // without the bar it IS a keyword — the exclusion is not a name list
  });
});
