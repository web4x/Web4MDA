// test-subject: M2ThingClass — the class this file tests (H5m: placement is derived from the unit; the name does not say it)
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { Child } from '../../../../../latest/test/Child.js';
import { TrackedTree } from '../../../../../latest/test/TrackedTree.js';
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
 * TH3's DERIVED facts — present though not rendered: derivable from what IS rendered or TS/JS TRANSLATION conventions pure
 * Thinglish does not show (plan of record 2026-10-03, Tron in plan mode; kept rulings 1–3 of 2026-10-02). An EXPLICIT, ruled
 * list — never an open exemption. ~~F6 (interface isAbstract derived from kind)~~ SUPERSEDED by ruling 2. RETIRED 2026-10-03
 * (inlining + ItemView gone): ~~an owner's `<XModel>` binding~~ — RENDERED again, now checked PRESENT; ~~ItemModel's TS name
 * and superclass (ruling 6)~~ — ItemModel renders under its own name.
 */
const DERIVED = [
  'RelationshipModel.source (= the owning class)',
  'ClassModel.level (from the namespace)',
  "ImportModel.isInterface (from the target's kind)",
  'typeArguments (from the extends type text)',
  'ClassModel.isEntry — translation fact (ruling 1: no `entry` keyword)',
  'ClassModel.isAbstract of an INTERFACE — translation fact (ruling 2, supersedes F6)',
  'an interface\'s `extends Interface` marker — translation fact (ruling 2)',
  "a MODEL's class-ness — translation fact (plan 2026-10-03: every XModel renders as a Thinglish interface; its concrete, instantiable entity class is the TS/JS translation)",
];

/** The committed `.thing` files and their text — derived from git, never a hand list. */
class ThingFiles {
  constructor() {}
  init(): this {
    return this;
  }
  tracked(): string[] {
    return new TrackedTree().init().list('*.thing').sort(); // TrackedTree owns the buffer policy (was Node's 1 MiB default)
  }
  text(path: string): string {
    return readFileSync(path, 'utf8');
  }
}

/** The member kinds of the grammar's `body` production, IN ORDER — DERIVED from ThinglishGrammar's ebnf (TH6), never a hand list. */
const BODY_ORDER: string[] = (/^body\s*=([^;]*);/m.exec(new ThinglishGrammar().init().ebnf)?.[1] ?? '').match(/[a-z]+/g) ?? [];
/** The plan of record's member order (2026-10-03, Tron) — the INDEPENDENT second source the derived grammar order must equal. */
const PLAN_ORDER = ['attribute', 'relationship', 'collection', 'property', 'method'];
/** A member kind's rank in the grammar's `body` (TH6). */
const RANK: Record<string, number> = Object.fromEntries(BODY_ORDER.map((k, i) => [k, i]));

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
      } else if ((m = /^ {2}(relationship|collection) \w+\??: \S+ (\w+)(?: (redefines) \w+)?(?: = .+)?$/.exec(line))) { // R7a: an end may carry its initializer, as an attribute does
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
  /** Classes whose MEMBERS this file carries: the type itself (inlining retired, plan 2026-10-03). */
  carriers(): ClassOf[] {
    return [this.cls];
  }
  memberEnds(of: ClassOf = this.cls): Rel[] {
    return of.relationships.filter((r) => ['contains', 'containedBy', 'references'].includes(r.kind) && r.name !== '');
  }
  private headerClauses(): Rel[] {
    return this.cls.relationships.filter((r) => r.kind === 'instanceOf' || r.kind === 'nesting');
  }
  /** The model types named as TYPE ARGUMENTS in a header type (`UcpComponent<Web4MDAModel>` → [Web4MDAModel]). */
  private modelArgs(type: string): string[] {
    return [...(/<(.*)>/.exec(type)?.[1] ?? '').matchAll(/[A-Za-z_]\w*/g)].map((m) => m[0]).filter((a) => this.layout.isModel(this.layout.named(a)));
  }
  /**
   * The declaring classes this file must depend on (TH3/TH5): the declarers of its STORED dependency relationships, minus itself.
   * U1 S3 ruling (oopPO 2026-10-14, cond 2): authored imports left the model - the stored fact is the dependency unit;
   * the declarer is resolved HERE (independent of the producer): the class of that name, else the class declaring that type alias.
   */
  dependencies(): string[] {
    const self = new Set(this.carriers().map((x) => x.name));
    const names = this.carriers().flatMap((x) => x.relationships.filter((r) => r.kind === 'dependency').map((r) => this.declarerOf(r.target)));
    let deps = [...new Set(names)].filter((n) => !self.has(n));
    // DERIVED row "an interface's `extends Interface` marker" (ruling 2): the import that marker needed goes with it — scoped to the marker only
    if (this.layout.isInterfaceType(this.cls) && bare(this.cls.superclass) === 'Interface') deps = deps.filter((d) => d !== 'Interface');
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
    const name = c.name;
    const isInterface = L.isInterfaceType(c);
    need(/^namespace \S+$/.test(ns) && (c.namespace === '' || ns === `namespace ${c.namespace}`), 'namespace'); // rule 7a: the model namespace IS fully qualified — the .thing states it verbatim, nothing prefixed
    for (const d of this.dependencies()) need(lines.some((l) => new RegExp(`^dependency \\S*\\.${esc(d)}\\.(${this.versions.map(esc).join('|')})$`).test(l)), `dependency ${d}`);
    need(new RegExp(`^${isInterface ? '' : '(?:abstract )?'}${isInterface ? 'interface' : 'class'} ${esc(name)}[ <]`).test(header), `kind (${isInterface ? 'interface' : 'class'} ${name})`);
    if (!isInterface) need(!c.isAbstract || header.startsWith('abstract '), 'isAbstract');
    need(c.typeParameters.length === 0 || header.includes(`${name}<${c.typeParameters.join(', ')}>`), 'typeParameters');
    const sup = bare(c.superclass);
    const implemented = header.replace(/^[^]*?\bimplements /, ' ');
    if (sup !== '' && sup !== 'Interface') need(new RegExp(` extends (?:[^{]*[ ,])?${esc(sup)}(?:[ ,<{]|$)`).test(header), `superclass ${sup}`);
    // plan 2026-10-03: the owner HOLDS its model — `extends UcpComponent<XModel>` is rendered (no inlining, no `implements`)
    for (const a of this.modelArgs(c.superclass)) need(new RegExp(`<[^>]*\\b${esc(a)}\\b[^>]*>`).test(header), `binding <${a}> (the owner holds its model, plan 2026-10-03)`);
    for (const t of c.interfaces.filter((t) => bare(t) !== 'Interface')) need(new RegExp(`[ ,]${esc(bare(t))}(?:[ ,<{]|$)`).test(isInterface ? header.replace(/^[^]*?\bextends /, ' ') : implemented), `implements ${bare(t)}`);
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
    if (!l.includes(`: ${r.target} ${r.kind}`)) out.push(`${n}.target+kind`);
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
    const abstract = m.isAbstract || (inInterface && m.body.length === 0); // RULE 8 (GO 2026-10-03): abstract FOLLOWS THE MODEL — isAbstract, or a BODYLESS interface member; an interface default body is not abstract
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
    const pureInterfaceMember = inInterface; // every interface (original or model) shows abstractness as a bodyless `;`, never the word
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
  /** TH3's HELD set, re-derived from the MODEL (G5 + F3; ItemModel's presentation rows SUPERSEDED by ruling 6); type-only from the STORED dependency units (U1 S3). */
  held(): string[] {
    const c = this.cls;
    return ['ModelUnit.uuid', ...c.typeAliases.map((t) => `TypeAliasModel ${t.name}`), ...c.relationships.filter((r) => r.kind === 'dependency' && r.isTypeOnly).map((r) => `ImportModel.isTypeOnly ${r.target}`)];
  }
  /** The class declaring `target`: the class of that name, else the one declaring a type alias of that name (never guessed: else itself). */
  private declarerOf(target: string): string {
    const all = this.layout.classes;
    return (all.find((k) => k.name === target) ?? all.find((k) => k.typeAliases.some((t) => t.name === target)))?.name ?? target;
  }
  /** Held facts must be ABSENT: no element's uuid appears in the text (uuids are unique, so a hit is a leak, never a coincidence). */
  leakedUuids(text: string): string[] {
    const units: { uuid: string; name: string }[] = this.carriers().flatMap((x) => [x, ...x.attributes, ...x.methods, ...x.relationships]); // dependency units are relationships (U1 S3: no authored imports remain)
    return units.filter((u) => u.uuid !== '' && text.includes(u.uuid)).map((u) => `${this.cls.name}: ${u.name} uuid`);
  }
}

/**
 * TH7 — RENDERING ONLY (Tron; spec/thinglish.md TH7, plan of record 2026-10-03): outside the NAMED builders (M2ThingClass,
 * ThinglishGrammar — their model, source and own generated targets; the gate files live inside them) the change set touches
 * only `*.thing` and the specs (the I1b sweep) — PLUS files whose change the caller PROVED rename-only (I2a: content == base
 * with the old model name → `ModelUnit`, see `Rename`). Anything else is a violation by name — an allowance from "whatever
 * changed" would be a fail-open.
 */
class RenderingScope {
  private builders: string[] = [];
  private renameOnly: (path: string) => boolean = () => false;
  constructor() {}
  init(builders: string[], renameOnly: (path: string) => boolean = () => false): this {
    this.builders = builders;
    this.renameOnly = renameOnly;
    return this;
  }
  violations(changed: string[]): string[] {
    return changed
      .filter((p) => !(/\/latest\/src\/thinglish\/.*\.thing$/.test(p) || /^spec\//.test(p) || this.builders.some((b) => p.startsWith(`${b}/`)) || this.renameOnly(p)))
      .sort();
  }
}

/**
 * The model-level RENAME of plan 2026-10-03 (I2a — Tron's ruling, verbatim in that plan of record: the model base becomes
 * `ModelUnit`, "its about making models Units so unique via UUID"). The old name is BUILT, never written, so this gate never counts itself. `hits()` reads the TREE (git grep,
 * a word STARTING with the old name: catches its `…Definition` too, never `isTyped…`/`TypedIor`). A hit is allowed ONLY inside a
 * struck `~~…~~` span of a spec, or in a dated plan record under `spec/plans/` (exempt BY PATH — flagged to oopPO: the plan's
 * own title names the rename). `isRenameOnly` is the per-file proof TH7 needs: after == before with old → new.
 */
class Rename {
  constructor() {}
  init(): this {
    return this;
  }
  get old(): string {
    return ['Typed', 'Model'].join('');
  }
  get renamed(): string {
    return 'ModelUnit';
  }
  hits(): { path: string; line: number; text: string }[] {
    let out = '';
    try {
      out = Child.execFileSync('git', ['grep', '-n', '-E', `(^|[^A-Za-z0-9_])${this.old}`], { encoding: 'utf8' });
    } catch (e) {
      if ((e as { status?: number }).status !== 1) throw e; // 1 = no match; anything else is a BLIND instrument, never silence
    }
    return out
      .split('\n')
      .filter(Boolean)
      .map((l) => {
        const [path = '', line = '0', ...rest] = l.split(':');
        return { path, line: Number(line), text: rest.join(':') };
      });
  }
  offenders(hits: { path: string; line: number; text: string }[]): string[] {
    return hits
      .filter((h) => !(h.path.startsWith('spec/plans/') || (h.path.startsWith('spec/') && !h.text.replace(/~~[^~]*~~/g, '').includes(this.old))))
      .map((h) => `${h.path}:${h.line}`);
  }
  /** oopPO's ruling (2026-10-03): spec/plans/ excluded; an OCCURRENCE counts as STRUCK only inside a strike span of a spec — TOTAL / STRUCK / LIVE, per occurrence. */
  tally(hits: { path: string; line: number; text: string }[]): { total: number; struck: number; live: number } {
    const count = (t: string): number => (t.match(new RegExp(`(^|[^A-Za-z0-9_])${this.old}`, 'g')) ?? []).length;
    let total = 0;
    let live = 0;
    for (const h of hits.filter((x) => !x.path.startsWith('spec/plans/'))) {
      total += count(h.text);
      live += h.path.startsWith('spec/') ? count(h.text.replace(/~~[^~]*~~/g, '')) : count(h.text);
    }
    return { total, struck: total - live, live };
  }
  isRenameOnly(before: string, after: string): boolean {
    return before.split(this.old).join(this.renamed) === after;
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
    return `${home.classFolder(c.name, 'thinglish').path}/${c.name}.${layout.isInterfaceType(c) ? 'interface' : 'class'}.thing`;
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

  it('the layout is DERIVED from the model (plan 2026-10-03): nothing inlined, EVERY model an interface, one shown type per class', () => {
    const models = layout.classes.filter((c) => layout.isModel(c));
    const shown = layout.shown();
    const interfaces = shown.filter((c) => layout.isInterfaceType(c));
    console.log(`PURE layout: models ${models.length} (all interfaces) · shown ${shown.length} = ${interfaces.length} interface + ${shown.length - interfaces.length} class`);
    expect(models.length, 'non-vacuous: the catalog has models').toBeGreaterThan(0);
    expect(shown.length, 'nothing inlined — every class is shown').toBe(layout.classes.length);
    expect(models.filter((m) => !layout.isInterfaceType(m)).map((m) => m.name), 'every XModel renders as an interface').toEqual([]);
    expect(['Model', 'ItemModel'].filter((n) => !layout.isInterfaceType(layout.named(n)!)), 'Model and ItemModel are interfaces').toEqual([]);
  });

  it('the layout rule is failable: it follows the SUPERCLASS chain, never a name — an owner stays a class, the same class re-parented under a model becomes an interface', () => {
    const web = layout.named('Web4MDA')!;
    expect([layout.isModel(web), layout.isInterfaceType(web)], 'an owner is not a model and stays a class').toEqual([false, false]);
    // a PLAIN stand-in with exactly the fields PureLayout reads (the model itself is read-only — never mutated)
    const rebased = new PureLayout().init(layout.classes.map((c) => (c.name === 'Web4MDA' ? ({ name: c.name, superclass: 'ItemModel', isInterface: false } as unknown as ClassOf) : c)));
    expect(rebased.isInterfaceType(rebased.named('Web4MDA')!), 're-parented under a model → interface').toBe(true);
  });

  it('TH1 one file per type, DERIVED (plan 2026-10-03): CHECKED / SKIPPED 0 / TOTAL; the right kind and name; every model its own .interface.thing', () => {
    const expected = layout.shown().map((c) => pathOf.get(c.name) ?? '').sort();
    const v = fileVerdict(expected, tracked());
    console.log(`TH1: CHECKED ${expected.length - v.missing.length} / SKIPPED 0 / TOTAL ${expected.length}`);
    expect(expected.length, 'derived: one file per class (nothing inlined)').toBe(layout.classes.length);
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

  it('TH3 lossless except EXACTLY the held set — facts on their OWN type (no inlining); DERIVED explicit; held(c) exact; no uuid leak', () => {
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
    expect(DERIVED, 'the derived / translation facts are an EXPLICIT, ruled list — never an open exemption').toHaveLength(8);
    expect(missing, 'model facts absent from the committed .thing').toEqual([]);
    expect(heldDiff, 'held(c) differs from the held set re-derived from the model').toEqual([]);
    expect(leaks, 'a HELD uuid rendered').toEqual([]);
  });

  it('TH3 is failable: a dropped model attribute on its INTERFACE and a dropped <XModel> binding on its OWNER are RED by name', () => {
    const owner = layout.named('Web4MDA')!;
    const model = layout.named('Web4MDAModel')!;
    const [attr] = model.attributes;
    if (attr === undefined) throw new Error('Web4MDAModel has no attribute — the seed would be vacuous');
    const mtext = thingOf(model);
    const dropped = mtext.split('\n').filter((l) => !new RegExp(`^ {2}(?:[a-z]+ )*attribute ${esc(attr.name)}(?::| =|$)`).test(l)).join('\n');
    expect(dropped, 'seed must change the text').not.toBe(mtext);
    expect(inv(model).missing(dropped)).toContain(`Web4MDAModel.${attr.name} (attribute)`);
    const otext = thingOf(owner);
    const unbound = otext.replace(/^(.*class Web4MDA[^{]*?extends \w+)<Web4MDAModel>/m, '$1');
    expect(unbound, 'seed must change the text').not.toBe(otext);
    expect(inv(owner).missing(unbound)).toContain('Web4MDA.binding <Web4MDAModel> (the owner holds its model, plan 2026-10-03)');
    class DropInitializer extends M2ThingClass {
      protected override attributeLine(a: Attr): string {
        return super.attributeLine(a).replace(/ = .*$/, '');
      }
    }
    const withInit = find((c) => c.attributes.some((a) => a.initializer !== ''), 'an initialized attribute');
    expect(inv(withInit).missing(seeded(new DropInitializer().init(), withInit)).some((f) => f.endsWith('.initializer'))).toBe(true);
  });

  it('TH3 oracle corrections are failable on their NEAREST dangerous member (a body on an abstract interface member, `abstract` stripped from a CLASS member, a non-marker interface dependency) + the RULE 8 standing seed (ItemModel.init default body)', () => {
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
    const noDep = thingOf(iface).split('\n').filter((l) => !new RegExp(`^dependency \\S*\\.${esc(dep)}\\.`).test(l)).join('\n');
    expect(inv(iface).missing(noDep)).toContain(`${iface.name}.dependency ${dep}`);
    // (4) RULE 8 standing seed (oopPO GO 2026-10-03): drop ItemModel.init's DEFAULT body in the renderer → RED by name. Seeded through
    //     the renderer's own unitOf, proven FAITHFUL first (== the committed file) — toSource() may blank a type by design.
    class Exposed extends M2ThingClass {
      unitText(c: ClassOf): string {
        return this.unitOf(c);
      }
    }
    class DropDefault extends Exposed {
      protected override methodLines(m: Meth, c: ClassOf): string[] {
        const lines = super.methodLines(m, c);
        if (m.name !== 'init' || c.name !== 'ItemModel') return lines;
        const head = lines[0] ?? '';
        return [head.endsWith(' {') ? `${head.slice(0, -2)};` : head];
      }
    }
    const unitOf = (r: Exposed, c: ClassOf): string => {
      r.within(catalog.homeLayout(''));
      r.createExisting(catalog);
      return r.unitText(r.create(c).classModel); // U1 S3 ruling (cond 3): the unit as PRODUCTION renders it - create() attaches the imports DERIVED from its stored dependency units
    };
    const item = layout.named('ItemModel')!;
    expect(item.methods.some((m) => m.name === 'init' && !m.isAbstract && m.body.length > 0), 'ItemModel.init carries a default body (non-vacuous)').toBe(true);
    const plain = unitOf(new Exposed().init(), item);
    expect(plain, 'faithful path: unseeded unitOf == the committed ItemModel.interface.thing').toBe(thingOf(item));
    // (5) abstract FOLLOWS THE MODEL: an interface default body is checked AS a body, never demanded bodyless (no false RED)
    expect(inv(item).missing(plain).filter((f) => f.startsWith('ItemModel.init.')), 'an interface default body is not a false RED').toEqual([]);
    const droppedBody = unitOf(new DropDefault().init(), item);
    expect(droppedBody, 'seed must change the text').not.toBe(plain);
    expect(inv(item).missing(droppedBody)).toContain('ItemModel.init.body');
    // (6) spec v4 rule 12 (oopPO 2026-10-03, MA3 kept): a nesting end (RULING 8668ce9a0/fcaa1236c, keyword `nesting`) is a HEADER clause on interfaces too
    const fsm = layout.named('FileServerModel')!;
    const fsText = thingOf(fsm);
    const noClause = fsText.replace(/^(interface FileServerModel [^{]*?) nesting DefaultFolder\b/m, '$1');
    expect(noClause, 'seed must change the text (the clause must be rendered first)').not.toBe(fsText);
    expect(inv(fsm).missing(noClause)).toContain('FileServerModel.nesting DefaultFolder (header clause)');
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

  it('TH6 member order: the grammar body order (DERIVED) == the plan (attribute → relationship → collection → property → method), and every .thing body follows it', () => {
    expect(BODY_ORDER, 'grammar body (derived from ThinglishGrammar) == plan of record 2026-10-03 (independent)').toEqual(PLAN_ORDER);
    const off = tracked().flatMap((p) => new ThingParse().init(files.text(p)).outOfOrder().map((o) => `${p}: ${o}`));
    expect(off).toEqual([]);
  });

  it('TH6 is failable: an out-of-order member is RED by name; grammar order is GREEN', () => {
    const good = ['class X {', '  attribute a = 1', '  relationship r: Y | null references', '  collection c?: Z contains', '  property p: T get;', '  m(): void;', '}', ''].join('\n');
    expect(new ThingParse().init(good).outOfOrder()).toEqual([]);
    const bad = ['class X {', '  m(): void;', '  attribute a = 1', '  collection c?: Z contains', '  relationship r: Y | null references', '}', ''].join('\n');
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
    expect(scope.violations([...ok, otherSpec, otherTest])).toEqual([otherTest]); // the I1b sweep may touch any spec; a test is not a spec
    // the RENAME (I2a): a file outside the builders passes ONLY when the caller PROVED its change rename-only — nearest member stays RED
    const renamed = new RenderingScope().init([`${W}/MOF/M2/M2ThingClass`, `${W}/ThinglishGrammar`], (p) => p === ts);
    expect(renamed.violations([...ok, puml, ts, model])).toEqual([model, puml].sort());
    // SCOPE REVERSED (oopPO 2026-10-03, MA3 stays Tron-ratified): no model change, no layout change — FileServerModelDefinition
    // and M1Layout's code are NOT allowed; each is RED by name (the nearest members of the withdrawn allowance)
    const fsDef = `${W}/DefaultFolder/latest/model/FileServerModelDefinition.ts`;
    const layoutTs = `${W}/MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.ts`;
    expect(scope.violations([...ok, fsDef, layoutTs])).toEqual([fsDef, layoutTs].sort());
    expect(scope.violations([`${W}/Web4MDA/latest/src/thinglish/EAM/layer2/Web4MDA.class.ts`])).toHaveLength(1); // only *.thing under thinglish/
  });

  it('RENAME complete (plan 2026-10-03 I2a): no word starting with the old model name outside struck spec history (dated plan records exempt BY PATH)', () => {
    const rename = new Rename().init();
    const hits = rename.hits();
    const t = rename.tally(hits);
    expect(rename.offenders(hits), `TOTAL ${t.total} / STRUCK ${t.struck} / LIVE ${t.live} (outside spec/plans/)`).toEqual([]);
    expect(t.live, 'LIVE').toBe(0);
  });

  it('RENAME check is failable both ways: an unstruck hit is RED by path:line; a struck spec hit and a dated plan record are not; a strike outside spec/ does not count; rename-only is exact', () => {
    const W = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
    const r = new Rename().init();
    expect(r.offenders([{ path: 'spec/mof.md', line: 3, text: `the ${r.old} interface` }])).toEqual(['spec/mof.md:3']);
    expect(r.offenders([{ path: 'spec/mof.md', line: 4, text: `~~the ${r.old} interface~~ ModelUnit` }])).toEqual([]);
    expect(r.offenders([{ path: 'spec/mof.md', line: 5, text: `~~${r.old}~~ and ${r.old}` }])).toEqual(['spec/mof.md:5']);
    expect(r.offenders([{ path: 'spec/plans/2026-10-03-x.md', line: 1, text: `${r.old} → ModelUnit` }])).toEqual([]);
    expect(r.offenders([{ path: `${W}/X/latest/src/ts/EAM/layer2/X.ts`, line: 9, text: `~~${r.old}~~` }])).toEqual([`${W}/X/latest/src/ts/EAM/layer2/X.ts:9`]);
    expect(r.tally([{ path: 'spec/plans/p.md', line: 1, text: r.old }, { path: 'spec/ucp.md', line: 2, text: `~~${r.old}~~` }, { path: 'spec/ucp.md', line: 3, text: r.old }])).toEqual({ total: 2, struck: 1, live: 1 });
    expect(r.tally([{ path: 'spec/ucp.md', line: 4, text: `~~${r.old}~~ and ${r.old}` }]), 'per OCCURRENCE: one line, one struck + one live').toEqual({ total: 2, struck: 1, live: 1 });
    expect(r.isRenameOnly(`a ${r.old} b ${r.old}Definition`, 'a ModelUnit b ModelUnitDefinition')).toBe(true);
    expect(r.isRenameOnly(`a ${r.old}`, 'a ModelUnit c')).toBe(false);
  });
});
