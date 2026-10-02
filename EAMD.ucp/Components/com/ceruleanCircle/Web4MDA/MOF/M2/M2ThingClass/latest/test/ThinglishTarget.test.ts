import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { Child } from '../../../../../latest/test/Child.js';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../../../../M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { M2ThingClass } from '../src/ts/EAM/layer2/M2ThingClass.js';
import { PureLayout, bare, esc, type ClassOf } from '../../../../../latest/test/PureLayout.js';
import { ThinglishGrammar } from '../../../../../ThinglishGrammar/latest/src/ts/EAM/layer2/ThinglishGrammar.js';

/**
 * oopTester's TARGET gate for PURE Thinglish (spec/thinglish.md, src/thinglish section, TH1–TH7; plan of record
 * spec/plans/2026-10-02-pure-thinglish-interfaces-and-inline-models.md, Tron's rulings 1–7) — the WHOLE catalog against the
 * COMMITTED `.thing` files. Expectations come from the MODEL (catalog references) and the GRAMMAR (ThinglishGrammar), never
 * from M2ThingClass's own rendering (an oracle must not be the code under test). Reported at the weakest literal: TH3 asserts
 * each model fact's identifying token on its line kind in the committed text — not a full parse-equality.
 */
type Attr = ClassOf['attributes'][number];
type Meth = ClassOf['methods'][number];
type Rel = ClassOf['relationships'][number];


/**
 * TH3's DERIVED facts — present though not rendered: derivable from what IS rendered (Step B rulings) or TS/JS TRANSLATION
 * conventions pure Thinglish does not show (Tron's rulings 1–7, plan mode 2026-10-02). An EXPLICIT, ruled list — never an
 * open exemption. ~~F6 (interface isAbstract derived from kind)~~ SUPERSEDED by ruling 2: not a Thinglish fact at all (item 7).
 */
const DERIVED = [
  'RelationshipModel.source (= the owning class)',
  'ClassModel.level (from the namespace)',
  "ImportModel.isInterface (from the target's kind)",
  'typeArguments (from the extends type text)',
  'ClassModel.isEntry — translation fact (ruling 1: no `entry` keyword)',
  "an owner's `<XModel>` binding — translation fact (rulings 4–5: inlined into the owner, or `implements` the model interface)",
  'ClassModel.isAbstract of an INTERFACE — translation fact (ruling 2, supersedes F6)',
  'an interface\'s `extends Interface` marker — translation fact (ruling 2)',
  "a MODEL's class-ness — translation fact (rulings 4–7: inlined into its owner, or an interface)",
  "ItemModel's TS name and superclass — translation facts (ruling 6: `interface ItemView extends View, Displayable`)",
];

/** The committed `.thing` files and their text — derived from git, never a hand list. */
class ThingFiles {
  constructor() {}
  init(): this {
    return this;
  }
  tracked(): string[] {
    return Child.execFileSync('git', ['ls-files', '*.thing'], { encoding: 'utf8' }).split('\n').filter(Boolean).sort();
  }
  text(path: string): string {
    return readFileSync(path, 'utf8');
  }
}

/** A member kind and its rank in the grammar's `body` (TH6): attribute → property → relationship → collection → method. */
const RANK: Record<string, number> = { attribute: 0, property: 1, relationship: 2, collection: 3, method: 4 };

/** One `.thing` text parsed by the GRAMMAR's line shapes (G1–G4), bodies + multi-line literals skipped: what every line IS. */
class ThingParse {
  namespace: string[] = [];
  dependencies: string[] = [];
  headers: string[] = [];
  attributes: string[] = [];
  ends: string[] = [];
  members: string[] = [];
  unclassified: string[] = [];
  keywords: { token: string; line: number }[] = [];
  order: { kind: string; line: number }[] = [];
  constructor() {}
  init(text: string): this {
    const lines = text.split('\n');
    let body = false;
    let literal = false;
    lines.forEach((line, i) => {
      if (literal) {
        if ((line.match(/`/g) ?? []).length % 2 === 1) literal = false;
        return;
      }
      if (body) {
        if (line === '  }') body = false;
        return;
      }
      const kw = (tokens: string[]): void => {
        for (const t of tokens.filter(Boolean)) this.keywords.push({ token: t, line: i + 1 });
      };
      const kind = (k: string): void => {
        this.order.push({ kind: k, line: i + 1 });
      };
      let m: RegExpExecArray | null;
      if (line.trim() === '' || line === '}') return;
      if ((m = /^(namespace) \S+$/.exec(line))) {
        this.namespace.push(line);
        kw([m[1] ?? '']);
      } else if ((m = /^(dependency) \S+$/.exec(line))) {
        this.dependencies.push(line);
        kw([m[1] ?? '']);
      } else if (/^(?:[a-z]+ )*(?:class|interface) \S/.test(line) && line.endsWith(' {')) {
        this.headers.push(line);
        let stripped = line;
        while (/<[^<>]*>/.test(stripped)) stripped = stripped.replace(/<[^<>]*>/g, '');
        kw(stripped.match(/\b[a-z]\w*\b/g) ?? []);
      } else if ((m = /^ {2}((?:[a-z]+ )*)(attribute) \w+/.exec(line))) {
        this.attributes.push(line);
        kw([...(m[1] ?? '').trim().split(' '), m[2] ?? '']);
        kind('attribute');
        if ((line.match(/`/g) ?? []).length % 2 === 1) literal = true;
      } else if ((m = /^ {2}(relationship|collection) \w+\??: \S+ (\w+)(?: (redefines) \w+)?$/.exec(line))) {
        this.ends.push(line);
        kw([m[1] ?? '', m[2] ?? '', m[3] ?? '']);
        kind(m[1] ?? '');
      } else if ((m = /^ {2}((?:[a-z]+ )*)(property) \w+(?:: .*)? (get|set)(;| \{)?$/.exec(line))) {
        this.members.push(line);
        kw([...(m[1] ?? '').trim().split(' '), m[2] ?? '', m[3] ?? '']);
        kind('property');
        if (m[4] === ' {') body = true; // a getter WITH a body (G2)
      } else if ((m = /^ {2}((?:[a-z]+ )*)\w+(?:<[^(]*>)?\(/.exec(line))) {
        this.members.push(line);
        kw((m[1] ?? '').trim().split(' '));
        kind('method');
        if (line.endsWith(' {')) body = true;
      } else this.unclassified.push(`${i + 1}: ${line}`);
    });
    return this;
  }
  /** TH6: member kinds out of grammar order, each named `line N: <kind> after <kind>`. */
  outOfOrder(): string[] {
    const out: string[] = [];
    let max = -1;
    let maxKind = '';
    for (const o of this.order) {
      const r = RANK[o.kind] ?? 99;
      if (r < max) out.push(`line ${o.line}: ${o.kind} after ${maxKind}`);
      if (r > max) {
        max = r;
        maxKind = o.kind;
      }
    }
    return out;
  }
}

/** The MODEL facts of one SHOWN type (TH3), each a named token check on its committed text — held + derived excluded. */
class FactInventory {
  private c: ClassOf | undefined = undefined;
  private versions: string[] = [];
  private layout = new PureLayout();
  constructor() {}
  init(c: ClassOf, versions: string[], layout: PureLayout): this {
    this.c = c;
    this.versions = versions;
    this.layout = layout;
    return this;
  }
  private get cls(): ClassOf {
    if (this.c === undefined) throw new Error('FactInventory: init(c) first');
    return this.c;
  }
  /** Classes whose MEMBERS this file carries: the type itself + every model inlined into it (rule 4). */
  carriers(): ClassOf[] {
    return [this.cls, ...this.layout.inlinedInto(this.cls)];
  }
  memberEnds(of: ClassOf = this.cls): Rel[] {
    return of.relationships.filter((r) => ['contains', 'containedBy', 'references'].includes(r.kind) && r.name !== '');
  }
  private headerClauses(): Rel[] {
    return this.cls.relationships.filter((r) => r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === ''));
  }
  /** The model types named as TYPE ARGUMENTS in a header type (`UcpComponent<Web4MDAModel>` → [Web4MDAModel]). */
  private modelArgs(type: string): string[] {
    return [...(/<(.*)>/.exec(type)?.[1] ?? '').matchAll(/[A-Za-z_]\w*/g)].map((m) => m[0]).filter((a) => this.layout.isModel(this.layout.named(a)));
  }
  /** The declaring classes this file must depend on (TH3/TH5): own + inlined models' imports, minus inlined models, minus itself. */
  dependencies(): string[] {
    const self = new Set(this.carriers().map((x) => x.name));
    const names = this.carriers().flatMap((x) => x.imports.map((i) => i.declaredBy));
    let deps = [...new Set(names)].filter((n) => !self.has(n) && !this.layout.isInlined(this.layout.named(n) ?? this.cls));
    // DERIVED row "an interface's `extends Interface` marker" (ruling 2): the import that marker needed goes with it — scoped to the marker only
    if (this.layout.isInterfaceType(this.cls) && bare(this.cls.superclass) === 'Interface') deps = deps.filter((d) => d !== 'Interface');
    // DERIVED row "ItemModel's TS name and superclass" (ruling 6): `interface ItemView extends View, Displayable` — the supertype imports follow (STRICTER: View + Displayable required)
    if (this.cls.name === 'ItemModel') deps = [...new Set([...deps.filter((d) => d !== bare(this.cls.superclass)), 'View', 'Displayable'])];
    return deps.sort();
  }
  /** The facts absent from `text`, each named `Class.fact` — empty = every non-held, non-derived fact present. */
  missing(text: string): string[] {
    const c = this.cls;
    const L = this.layout;
    const lines = text.split('\n');
    const out: string[] = [];
    const need = (ok: boolean, fact: string): void => {
      if (!ok) out.push(`${c.name}.${fact}`);
    };
    const header = lines.find((l) => /^(?:[a-z]+ )*(?:class|interface) \S/.test(l) && l.endsWith(' {')) ?? '';
    const ns = lines[0] ?? '';
    const name = L.typeName(c.name);
    const isInterface = L.isInterfaceType(c);
    need(/^namespace \S+$/.test(ns) && (c.namespace === '' || ns.endsWith(`.${c.namespace}`)), 'namespace');
    for (const d of this.dependencies()) need(lines.some((l) => new RegExp(`^dependency \\S*\\.${esc(L.typeName(d))}\\.(${this.versions.map(esc).join('|')})$`).test(l)), `dependency ${d}`);
    for (const inl of L.inlinedInto(c)) need(!lines.some((l) => new RegExp(`^dependency \\S*\\.${esc(inl.name)}\\.`).test(l)), `no dangling dependency on the inlined ${inl.name}`);
    need(new RegExp(`^${isInterface ? '' : '(?:abstract )?'}${isInterface ? 'interface' : 'class'} ${esc(name)}[ <]`).test(header), `kind (${isInterface ? 'interface' : 'class'} ${name})`);
    if (!isInterface) need(!c.isAbstract || header.startsWith('abstract '), 'isAbstract');
    need(c.typeParameters.length === 0 || header.includes(`${name}<${c.typeParameters.join(', ')}>`), 'typeParameters');
    const sup = bare(c.superclass);
    const implemented = header.replace(/^[^]*?\bimplements /, ' ');
    if (name === 'ItemView') need(/ extends View, Displayable(?: |$)/.test(header), 'ruling 6: extends View, Displayable');
    else if (sup !== '' && sup !== 'Interface') need(new RegExp(` extends (?:[^{]*[ ,])?${esc(L.typeName(sup))}(?:[ ,<{]|$)`).test(header), `superclass ${L.typeName(sup)}`);
    for (const a of this.modelArgs(c.superclass)) {
      const arg = L.named(a);
      if (arg !== undefined && L.isInlined(arg)) need(!new RegExp(`<[^>]*\\b${esc(a)}\\b`).test(header), `binding <${a}> dropped (inlined, rule 4)`);
      else need(new RegExp(`\\bimplements [^{]*\\b${esc(L.typeName(a))}\\b`).test(header), `implements ${L.typeName(a)} (shared model, rule 5)`);
    }
    for (const t of c.interfaces.filter((t) => bare(t) !== 'Interface')) need(new RegExp(`[ ,]${esc(L.typeName(bare(t)))}(?:[ ,<{]|$)`).test(isInterface ? header.replace(/^[^]*?\bextends /, ' ') : implemented), `implements ${bare(t)}`);
    for (const inl of L.inlinedInto(c)) {
      const base = bare(inl.superclass);
      const b = L.named(base);
      if (b !== undefined && L.isModel(b) && !L.isInlined(b) && base !== 'Model') need(new RegExp(`\\bimplements [^{]*\\b${esc(L.typeName(base))}\\b`).test(header), `implements ${L.typeName(base)} (base of the inlined ${inl.name}, rule 4)`);
    }
    for (const r of this.headerClauses()) need(header.includes(` ${r.kind} `) && new RegExp(`\\b${esc(r.target)}\\b`).test(header), `${r.kind} ${r.target} (header clause)`);
    for (const carrier of this.carriers()) {
      for (const a of carrier.attributes) out.push(...this.attributeMissing(carrier, a, lines, text));
      for (const r of this.memberEnds(carrier)) out.push(...this.endMissing(carrier, r, lines));
      for (const m of carrier.methods) out.push(...this.methodMissing(carrier, m, lines, isInterface));
    }
    return out;
  }
  private attributeMissing(owner: ClassOf, a: Attr, lines: string[], text: string): string[] {
    const n = `${owner.name}.${a.name}`;
    const l = lines.find((x) => new RegExp(`^ {2}(?:[a-z]+ )*attribute ${esc(a.name)}(?::| =|$)`).test(x));
    if (l === undefined) return [`${n} (attribute)`];
    const pre = l.slice(0, l.indexOf('attribute '));
    const out: string[] = [];
    if (a.type !== '' && !l.includes(`${a.name}: ${a.type}`)) out.push(`${n}.type`);
    if (a.initializer !== '' && !text.includes(`attribute ${a.name}${a.type === '' ? '' : `: ${a.type}`} = ${a.initializer}`)) out.push(`${n}.initializer`);
    if (a.isStatic && !pre.includes('static ')) out.push(`${n}.isStatic`);
    if (a.visibility !== 'public' && !pre.includes(`${a.visibility} `)) out.push(`${n}.visibility`);
    if (a.isOverride && !pre.includes('override ')) out.push(`${n}.isOverride`);
    if (a.isReadonly && !pre.includes('readonly ')) out.push(`${n}.isReadonly`);
    return out;
  }
  private endMissing(owner: ClassOf, r: Rel, lines: string[]): string[] {
    const n = `${owner.name}.${r.name}`;
    const l = lines.find((x) => new RegExp(`^ {2}(?:relationship|collection) ${esc(r.name)}\\??: `).test(x));
    if (l === undefined) return [`${n} (${r.kind} end)`];
    const out: string[] = [];
    const many = r.multiplicity.endsWith('n'); // G4: to many = collection (oracle of the grammar rule, not the renderer)
    const optional = r.multiplicity.startsWith('0'); // F2: lower bound 0 = `?`
    if (!l.startsWith(`  ${many ? 'collection' : 'relationship'} `)) out.push(`${n}.multiplicity (relationship|collection)`);
    if (l.includes(`${r.name}?:`) !== optional) out.push(`${n}.multiplicity (? = lower bound 0)`);
    if (!l.includes(`: ${this.layout.typeName(r.target)} ${r.kind}`)) out.push(`${n}.target+kind`);
    if (r.redefines !== '' && !l.endsWith(` redefines ${r.redefines}`)) out.push(`${n}.redefines`);
    return out;
  }
  private methodMissing(owner: ClassOf, m: Meth, lines: string[], inInterface: boolean): string[] {
    const n = `${owner.name}.${m.name}`;
    const at = lines.findIndex((x) =>
      m.isGetter ? new RegExp(`^ {2}(?:[a-z]+ )*property ${esc(m.name)}(?::| get)`).test(x) : new RegExp(`^ {2}(?:[a-z]+ )*${esc(m.name)}(?:<[^(]*>)?\\(`).test(x),
    );
    if (at < 0) return [`${n} (${m.isGetter ? 'property' : 'method'})`];
    const l = lines[at] ?? '';
    const pre = l.slice(0, l.search(m.isGetter ? /property / : new RegExp(`${esc(m.name)}(?:<|\\()`)));
    const out: string[] = [];
    const abstract = m.isAbstract || (inInterface && owner.isInterface); // a TS-interface member is abstract; a model-interface keeps its bodies (G2)
    if (m.typeParameters.length > 0 && !l.includes(`${m.name}<${m.typeParameters.join(', ')}>(`)) out.push(`${n}.typeParameters`);
    for (const p of m.parameters) {
      const token = `${p.isRest ? '...' : ''}${p.name}${p.isOptional ? '?' : ''}`;
      if (!new RegExp(`[(,] ?${esc(token)}(?::|,| =|\\))`).test(l)) out.push(`${n}(${p.name}) ${p.isRest ? '...' : ''}${p.isOptional ? '?' : ''}name`);
      if (p.type !== '' && !l.includes(`${token}: ${p.type}`)) out.push(`${n}(${p.name}).type`);
      if (p.defaultValue !== '' && !l.includes(` = ${p.defaultValue}`)) out.push(`${n}(${p.name}).defaultValue`);
    }
    if (m.returnType !== '' && !l.includes(m.isGetter ? `${m.name}: ${m.returnType} ` : `): ${m.returnType}`)) out.push(`${n}.returnType`);
    // Tron (spec, verbatim): "in pure thinglish there is no need for interfaces to be abstract classes" — a pure-interface member is a
    // BODYLESS signature (`…;`, still checked); the word `abstract` is the TS translation. A CLASS's abstract member keeps `abstract`.
    const pureInterfaceMember = inInterface && owner.isInterface;
    if (abstract && !(l.endsWith(';') && (pureInterfaceMember || pre.includes('abstract ')))) out.push(`${n}.isAbstract (${pureInterfaceMember ? 'bodyless …;' : 'abstract …;'})`);
    if (m.isStatic && !pre.includes('static ')) out.push(`${n}.isStatic`);
    if (m.visibility !== 'public' && !pre.includes(`${m.visibility} `)) out.push(`${n}.visibility`);
    if (m.isOverride && !pre.includes('override ')) out.push(`${n}.isOverride`);
    if (m.isAsync && !pre.includes('async ')) out.push(`${n}.isAsync`);
    if (!abstract) {
      const body = m.body.map((b) => (b === '' ? '' : `    ${b}`));
      const got = lines.slice(at + 1, at + 1 + body.length);
      if (JSON.stringify(got) !== JSON.stringify(body) || lines[at + 1 + body.length] !== '  }') out.push(`${n}.body`);
    }
    return out;
  }
  /** TH3's HELD set, re-derived from the MODEL (G5 + F3; ItemModel's presentation rows SUPERSEDED by ruling 6). */
  held(): string[] {
    const c = this.cls;
    return ['TypedModel.uuid', ...c.typeAliases.map((t) => `TypeAliasModel ${t.name}`), ...c.imports.filter((i) => i.isTypeOnly).map((i) => `ImportModel.isTypeOnly ${i.name}`)];
  }
  /** Held facts must be ABSENT: no element's uuid appears in the text (uuids are unique, so a hit is a leak, never a coincidence). */
  leakedUuids(text: string): string[] {
    const units: { uuid: string; name: string }[] = this.carriers().flatMap((x) => [x, ...x.attributes, ...x.methods, ...x.relationships, ...x.imports]);
    return units.filter((u) => u.uuid !== '' && text.includes(u.uuid)).map((u) => `${this.cls.name}: ${u.name} uuid`);
  }
}

/**
 * TH7 — RENDERING ONLY (Tron; spec/thinglish.md TH7 v5, word for word): outside the NAMED builders (M2ThingClass,
 * ThinglishGrammar — their model, source and own generated targets; the gate files live inside them), THIS spec
 * (spec/thinglish.md) and the gate itself, the change set touches only `*.thing`. Any OTHER component's model, TS, generated
 * target or test, and any other spec, is a violation by name — an allowance from "whatever changed" would be a fail-open.
 */
class RenderingScope {
  private builders: string[] = [];
  constructor() {}
  init(builders: string[]): this {
    this.builders = builders;
    return this;
  }
  violations(changed: string[]): string[] {
    return changed
      .filter((p) => !(/\/latest\/src\/thinglish\/.*\.thing$/.test(p) || p === 'spec/thinglish.md' || this.builders.some((b) => p.startsWith(`${b}/`))))
      .sort();
  }
}

describe('PURE Thinglish TARGET gate (oopTester, spec/thinglish.md TH1–TH7) — the whole catalog vs the committed .thing files', () => {
  const catalog = new M1Catalog().init();
  const grammar = new ThinglishGrammar().init();
  const files = new ThingFiles().init();
  const layout = new PureLayout();
  let home: M1Layout | undefined = undefined;
  const pathOf = new Map<string, string>();
  const expectedPath = (c: ClassOf): string => {
    if (home === undefined) throw new Error('layout not loaded');
    return `${home.classFolder(c.name, 'thinglish').path}/${layout.typeName(c.name)}.${layout.isInterfaceType(c) ? 'interface' : 'class'}.thing`;
  };
  beforeAll(async () => {
    await M1Catalog.load();
    await M1Layout.load(catalog);
    home = catalog.homeLayout('');
    layout.init(catalog.classes());
    for (const c of layout.shown()) pathOf.set(c.name, expectedPath(c));
  });
  const thingOf = (c: ClassOf): string => files.text(pathOf.get(c.name) ?? '');
  const tracked = (): string[] => files.tracked();
  const fileVerdict = (expected: string[], have: string[]): { missing: string[]; extra: string[] } => ({
    missing: expected.filter((p) => !have.includes(p)).sort(),
    extra: have.filter((p) => !expected.includes(p)).sort(),
  });
  const seeded = (render: M2ThingClass, c: ClassOf): string => {
    render.within(catalog.homeLayout(''));
    return render.createExisting(catalog).find((x) => x.name === c.name)?.toSource() ?? '';
  };
  const find = (pred: (c: ClassOf) => boolean, what: string): ClassOf => {
    const c = layout.shown().find(pred);
    if (c === undefined) throw new Error(`no SHOWN class has ${what} — the seed would be vacuous`);
    return c;
  };
  const inv = (c: ClassOf): FactInventory => new FactInventory().init(c, grammar.versionValues, layout);

  it('the layout is DERIVED from model references (rule 4, owner = a non-model class): 20 inline, 13 model-interfaces, 82 shown = 21 interface + 61 class', () => {
    const models = layout.classes.filter((c) => layout.isModel(c));
    const inlined = models.filter((m) => layout.isInlined(m));
    const shown = layout.shown();
    const interfaces = shown.filter((c) => layout.isInterfaceType(c));
    console.log(`PURE layout: models ${models.length} · inline ${inlined.length} (${inlined.map((m) => `${m.name}→${layout.ownerOf(m)?.name ?? '?'}`).join(' ')}) · model-interfaces ${models.length - inlined.length} · shown ${shown.length} = ${interfaces.length} interface + ${shown.length - interfaces.length} class`);
    expect([models.length, inlined.length, models.length - inlined.length]).toEqual([33, 20, 13]);
    expect([shown.length, interfaces.length, shown.length - interfaces.length]).toEqual([82, 21, 61]);
    expect(layout.ownerOf(layout.named('ScenarioIndexModel') ?? models[0]!)?.name).toBe('ScenarioIndex'); // import-only binding counts
    expect(layout.isInlined(layout.named('TypeAliasModel')!)).toBe(false); // its only referrer ClassModel is a MODEL → interface (v4)
  });

  it('the layout rule is failable: a SECOND referrer, an extender, or a MODEL referrer each turn an inline model into an interface', () => {
    const m = layout.named('Web4MDAModel')!;
    const owner = layout.ownerOf(m)!;
    expect(owner.name).toBe('Web4MDA');
    // a PLAIN stand-in with exactly the fields PureLayout reads (the model itself is read-only — never mutated)
    const clone = (c: ClassOf, patch: Partial<Pick<ClassOf, 'name' | 'superclass' | 'interfaces' | 'typeParameters' | 'imports' | 'isInterface'>>): ClassOf =>
      ({ name: c.name, superclass: c.superclass, interfaces: c.interfaces, typeParameters: c.typeParameters, imports: c.imports, isInterface: c.isInterface, ...patch }) as unknown as ClassOf;
    const second = clone(owner, { name: 'Web4MDA2' });
    expect(new PureLayout().init([...layout.classes, second]).isInlined(m)).toBe(false);
    const extender = clone(m, { name: 'Web4MDAModel2', superclass: 'Web4MDAModel', imports: [] });
    expect(new PureLayout().init([...layout.classes, extender]).isInlined(m)).toBe(false);
    const modelRef = new PureLayout().init(layout.classes.map((c) => (c.name === 'Web4MDA' ? clone(c, { superclass: 'TypedModel' }) : c)));
    expect(modelRef.isInlined(m)).toBe(false);
  });

  it('TH1 one file per SHOWN type, DERIVED (rules 4–7): CHECKED / SKIPPED 0 / TOTAL; the right kind and name; no file for an inlined model', () => {
    const expected = layout.shown().map((c) => pathOf.get(c.name) ?? '').sort();
    const v = fileVerdict(expected, tracked());
    console.log(`TH1: CHECKED ${expected.length - v.missing.length} / SKIPPED 0 / TOTAL ${expected.length}`);
    expect(expected.length).toBe(82);
    expect(v).toEqual({ missing: [], extra: [] });
    expect(tracked().filter((p) => p.endsWith('.interface.thing')).length).toBe(layout.shown().filter((c) => layout.isInterfaceType(c)).length);
  });

  it('TH1 is failable: a MISSING file, a WRONG-KIND file and a file for an INLINED model are each RED by name', () => {
    const expected = layout.shown().map((c) => pathOf.get(c.name) ?? '').sort();
    const [first] = expected;
    expect(fileVerdict(expected, expected.slice(1)).missing).toEqual([first]);
    const wrong = expected.map((p) => (p === first ? p.replace(/\.(class|interface)\.thing$/, (_, k: string) => `.${k === 'class' ? 'interface' : 'class'}.thing`) : p));
    expect(fileVerdict(expected, wrong).missing).toEqual([first]);
    const ghost = `${home!.classFolder('Web4MDAModel', 'thinglish').path}/Web4MDAModel.class.thing`;
    expect(fileVerdict(expected, [...expected, ghost]).extra).toEqual([ghost]);
  });

  it('TH2 generated from the model: every committed .thing is IN the real pipeline\'s byte-compare scope (Pipeline.test "reproduces them byte for byte")', () => {
    expect(tracked().filter((p) => !catalog.isGenerated(p)), 'a .thing the real-pipeline gate would not compare').toEqual([]);
    expect(catalog.homeDirectories).toContain('thinglish');
  });

  it('TH3 lossless except EXACTLY the held set — facts on the OWNER (inlined) or the model-interface; DERIVED explicit; held(c) exact; no uuid leak', () => {
    const thing = new M2ThingClass().init().within(catalog.homeLayout(''));
    const missing: string[] = [];
    const heldDiff: string[] = [];
    const leaks: string[] = [];
    for (const c of layout.shown()) {
      const text = thingOf(c);
      missing.push(...inv(c).missing(text));
      leaks.push(...inv(c).leakedUuids(text));
      if (JSON.stringify(thing.held(c)) !== JSON.stringify(inv(c).held())) heldDiff.push(c.name);
    }
    console.log(`TH3 MISSING (printed so none hides): ${missing.join(' | ')}`);
    console.log(`TH3: ${layout.shown().length} shown types; DERIVED (${DERIVED.length}): ${DERIVED.join(' · ')}`);
    expect(DERIVED, 'the derived / translation facts are an EXPLICIT, ruled list — never an open exemption').toHaveLength(10);
    expect(missing, 'model facts absent from the committed .thing').toEqual([]);
    expect(heldDiff, 'held(c) differs from the held set re-derived from the model').toEqual([]);
    expect(leaks, 'a HELD uuid rendered').toEqual([]);
  });

  it('TH3 is failable: a dropped inlined member, a kept <XModel> binding and a dangling dependency on an inlined model are RED by name', () => {
    const owner = layout.named('Web4MDA')!;
    const text = thingOf(owner);
    const model = layout.named('Web4MDAModel')!;
    const [attr] = model.attributes;
    if (attr === undefined) throw new Error('Web4MDAModel has no attribute — the seed would be vacuous');
    const dropped = text.split('\n').filter((l) => !new RegExp(`^ {2}(?:[a-z]+ )*attribute ${esc(attr.name)}(?::| =|$)`).test(l)).join('\n');
    expect(inv(owner).missing(dropped)).toContain(`Web4MDAModel.${attr.name} (attribute)`);
    const bound = text.replace(/^(.*class Web4MDA[^{]*?extends \w+)/m, '$1<Web4MDAModel>');
    expect(inv(owner).missing(bound)).toContain('Web4MDA.binding <Web4MDAModel> dropped (inlined, rule 4)');
    const dangling = text.replace(/^(dependency [^\n]*)$/m, '$1\ndependency com.ceruleanCircle.Web4MDA.Web4MDAModel.latest');
    expect(inv(owner).missing(dangling)).toContain('Web4MDA.no dangling dependency on the inlined Web4MDAModel');
    class DropInitializer extends M2ThingClass {
      protected override attributeLine(a: Attr): string {
        return super.attributeLine(a).replace(/ = .*$/, '');
      }
    }
    const withInit = find((c) => c.attributes.some((a) => a.initializer !== ''), 'an initialized attribute');
    expect(inv(withInit).missing(seeded(new DropInitializer().init(), withInit)).some((f) => f.endsWith('.initializer'))).toBe(true);
  });

  it('TH3 oracle corrections (rulings 2/6) are failable on their NEAREST dangerous member: a body on an interface member, `abstract` stripped from a CLASS member, a non-marker interface dependency, ItemView without View', () => {
    // (1) a pure-interface member is still checked — as a BODYLESS signature
    const disp = layout.named('Displayable')!;
    const bodied = thingOf(disp).replace(/^( {2}property name: string get);$/m, '$1 { return \'\'; }');
    expect(bodied, 'seed must change the text').not.toBe(thingOf(disp));
    expect(inv(disp).missing(bodied)).toContain('Displayable.name.isAbstract (bodyless …;)');
    // (2) a CLASS's abstract member must still carry `abstract`
    const cls = find((c) => !layout.isInterfaceType(c) && c.methods.some((m) => m.isAbstract), 'a class with an abstract member');
    const am = cls.methods.find((m) => m.isAbstract)!;
    const stripped = thingOf(cls).replace(new RegExp(`^( {2}(?:[a-z]+ )*)abstract ((?:[a-z]+ )*${esc(am.name)}\\b)`, 'm'), '$1$2');
    expect(stripped, 'seed must change the text').not.toBe(thingOf(cls));
    expect(inv(cls).missing(stripped).some((f) => f.endsWith(`${am.name}.isAbstract (abstract …;)`))).toBe(true);
    // (3) ONLY the marker's import is derived — an interface dropping any OTHER dependency stays RED
    const iface = find((c) => layout.isInterfaceType(c) && inv(c).dependencies().length > 0, 'an interface with a non-marker dependency');
    const [dep] = inv(iface).dependencies();
    if (dep === undefined) throw new Error('no dependency — the seed would be vacuous');
    const noDep = thingOf(iface).split('\n').filter((l) => !new RegExp(`^dependency \\S*\\.${esc(layout.typeName(dep))}\\.`).test(l)).join('\n');
    expect(inv(iface).missing(noDep)).toContain(`${iface.name}.dependency ${dep}`);
    // (4) ruling 6 makes ItemView REQUIRE View (and Displayable)
    const item = layout.named('ItemModel')!;
    const noView = thingOf(item).split('\n').filter((l) => !/^dependency \S*\.View\./.test(l)).join('\n');
    expect(inv(item).missing(noView)).toContain('ItemModel.dependency View');
    // (5) spec v6 rule 4 (D2, ruled): the owner IMPLEMENTS its inlined model's base — the non-ItemView path, so the arm stays proven once D2 is green
    const idx = layout.named('ScenarioIndex')!;
    const noBase = thingOf(idx).replace(/^(class ScenarioIndex [^{]*?) implements FileModel\b/m, '$1');
    expect(noBase, 'seed must change the text').not.toBe(thingOf(idx));
    expect(inv(idx).missing(noBase)).toContain('ScenarioIndex.implements FileModel (base of the inlined ScenarioIndexModel, rule 4)');
  });

  it('TH4 only GRAMMAR keywords: every keyword-position token in every .thing belongs to the set DERIVED from ThinglishGrammar — `entry` is not one', () => {
    const allowed = grammar.keywords;
    const offenders: string[] = [];
    const used = new Map<string, number>();
    for (const p of tracked()) {
      for (const k of new ThingParse().init(files.text(p)).keywords) {
        used.set(k.token, (used.get(k.token) ?? 0) + 1);
        if (!allowed.includes(k.token)) offenders.push(`${p}:${k.line} ${k.token}`);
      }
    }
    console.log(`TH4: grammar keywords ${allowed.length}; used ${used.size}: ${[...used.entries()].map(([k, n]) => `${k}×${n}`).join(' ')}`);
    expect(allowed).not.toContain('entry'); // ruling 1: the keyword is gone from the grammar of record
    expect(used.size).toBeGreaterThan(5); // not hollow
    expect(offenders).toEqual([]);
  });

  it('TH4 is failable: an `entry` class header, an invented member keyword and an invented header clause are RED by name', () => {
    const parse = new ThingParse().init(['namespace a.b', '', 'entry class X extends Y mixes Z {', '  frozen attribute x = 1', '}', ''].join('\n'));
    expect(parse.keywords.map((k) => k.token).filter((t) => !grammar.keywords.includes(t))).toEqual(['entry', 'mixes', 'frozen']);
  });

  it('TH5 no invention, no silent drop: per shown type the committed lines match the MODEL (own + inlined) one-to-one, nothing unclassified', () => {
    const off: string[] = [];
    for (const c of layout.shown()) {
      const p = new ThingParse().init(thingOf(c));
      const i = inv(c);
      const carriers = i.carriers();
      const want = {
        namespace: 1,
        dependencies: i.dependencies().length,
        headers: 1,
        attributes: carriers.reduce((n, x) => n + x.attributes.length, 0),
        ends: carriers.reduce((n, x) => n + i.memberEnds(x).length, 0),
        members: carriers.reduce((n, x) => n + x.methods.length, 0),
      };
      const got = { namespace: p.namespace.length, dependencies: p.dependencies.length, headers: p.headers.length, attributes: p.attributes.length, ends: p.ends.length, members: p.members.length };
      if (JSON.stringify(got) !== JSON.stringify(want)) off.push(`${c.name}: got ${JSON.stringify(got)} want ${JSON.stringify(want)}`);
      for (const u of p.unclassified) off.push(`${c.name}: unclassified ${u}`);
    }
    console.log(`TH5 OFF (printed so none hides): ${off.join(' | ')}`);
    expect(off).toEqual([]);
  });

  it('TH5 is failable: an extra (invented) member line and a dropped one are RED; an INEXPRESSIBLE fact is a NAMED error, never made up or dropped', () => {
    const c = find((x) => x.attributes.length > 0, 'an attribute');
    const text = thingOf(c);
    expect(new ThingParse().init(text.replace(/\n {2}(?:[a-z]+ )*attribute /, '\n  attribute invented = 1\n  attribute ')).attributes.length).toBe(new ThingParse().init(text).attributes.length + 1);
    expect(new ThingParse().init(text.replace(/\n {2}(?:[a-z]+ )*attribute [^\n]*/, '')).attributes.length).toBe(new ThingParse().init(text).attributes.length - 1);
    const odd = Object.assign(Object.create(Object.getPrototypeOf(c) as object) as ClassOf, c, {
      relationships: [...c.relationships, Object.assign(Object.create(Object.getPrototypeOf(c.relationships[0] ?? {}) as object) as Rel, { kind: 'mixes', name: 'blend', target: 'X', multiplicity: '0..1', redefines: '', uuid: '' })],
    });
    const thing = new M2ThingClass().init().within(catalog.homeLayout(''));
    thing.createExisting(catalog);
    expect(() => thing.create(odd).toSource()).toThrow(/cannot express: mixes 'blend'/);
  });

  it('TH6 member order: in every .thing body the member kinds run attribute → property → relationship → collection → method', () => {
    const off = tracked().flatMap((p) => new ThingParse().init(files.text(p)).outOfOrder().map((o) => `${p}: ${o}`));
    expect(off).toEqual([]);
  });

  it('TH6 is failable: an out-of-order member is RED by name; grammar order is GREEN', () => {
    const good = ['class X {', '  attribute a = 1', '  property p: T get;', '  relationship r?: Y references', '  collection c?: Z contains', '  m(): void;', '}', ''].join('\n');
    expect(new ThingParse().init(good).outOfOrder()).toEqual([]);
    const bad = ['class X {', '  m(): void;', '  attribute a = 1', '  collection c?: Z contains', '  relationship r?: Y references', '}', ''].join('\n');
    expect(new ThingParse().init(bad).outOfOrder()).toEqual(['line 3: attribute after method', 'line 4: collection after method', 'line 5: relationship after method']);
  });

  it('TH7 rendering only — failable BOTH ways: outside src/thinglish/** a change may touch only spec/, tests and components whose OWN model/TS changed', () => {
    const W = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
    const scope = new RenderingScope().init([`${W}/MOF/M2/M2ThingClass`, `${W}/ThinglishGrammar`]); // the plan's I2 builders
    const ok = [
      `${W}/Web4MDA/latest/src/thinglish/EAM/layer2/Web4MDA.class.thing`,
      'spec/thinglish.md',
      `${W}/MOF/M2/M2ThingClass/latest/test/ThinglishTarget.test.ts`,
      `${W}/MOF/M2/M2ThingClass/latest/src/ts/EAM/layer2/M2ThingClass.ts`,
      `${W}/MOF/M2/M2ThingClass/latest/src/js/EAM/layer2/M2ThingClass.js`, // a BUILDER's own targets follow its own change
      `${W}/ThinglishGrammar/latest/model/ThinglishGrammarModelDefinition.ts`,
    ];
    expect(scope.violations(ok)).toEqual([]);
    // RED both ways: another component's generated target AND its model/TS (the nearest dangerous member of the allowance)
    const puml = `${W}/Web4MDA/latest/src/puml/EAM/layer2/Web4MDA.puml`;
    const ts = `${W}/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.ts`;
    const model = `${W}/Web4MDA/latest/model/Web4MDADefinition.ts`;
    expect(scope.violations([...ok, puml, ts, model])).toEqual([model, puml, ts].sort());
    // ...and beyond the spec's words: ANOTHER spec and ANOTHER component's test are not "this spec and the gate itself"
    const otherSpec = 'spec/mof.md';
    const otherTest = `${W}/latest/test/Pipeline.test.ts`;
    expect(scope.violations([...ok, otherSpec, otherTest])).toEqual([otherTest, otherSpec].sort());
    expect(scope.violations([`${W}/Web4MDA/latest/src/thinglish/EAM/layer2/Web4MDA.class.ts`])).toHaveLength(1); // only *.thing under thinglish/
  });
});
