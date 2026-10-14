import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Model } from '../src/ts/EAM/layer3/Model.js';
import { Mof } from '../src/ts/EAM/layer2/Mof.js';
import { InternetProfile } from '../../Ior/InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { ScenarioIndex } from '../../ScenarioIndex/latest/src/ts/EAM/layer2/ScenarioIndex.js';
import { ScenarioIndexModel } from '../../ScenarioIndex/latest/src/ts/EAM/layer3/ScenarioIndexModel.js';
import { OoshUnit } from '../../OoshUnit/latest/src/ts/EAM/layer2/OoshUnit.js';
import { Loaded } from './Loaded.js';
import { Scratch } from './Scratch.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/**
 * R3 gate (plan references-by-IOR, AMENDED 09d2982c; spec/model-json.md "Storage form: BY REFERENCE", AC12) — written
 * RED-FIRST in R3 s0: every arm that the build makes true is `it.fails` until the R3 step that lands it flips it to `it`
 * ((a) and (c-write) flipped in R3 s1: the generic by-reference Model.toJSON + UcpUnit/Ior.toReference)
 * (vitest REDs an `it.fails` the moment it passes). Everything is DERIVED, never a hand list:
 *  - models = concrete catalog classes whose live class extends Model; ends = their relationship ends that are keys of
 *    the live `toJSON()` (the rule TypedReferences and OoshUnit use);
 *  - the Ior FAMILY (case A) = `Ior` plus every target reachable from `IorModel` through reference ends (the parts the
 *    Ior owns, and every subclass of a member — InternetProfile IS a TaggedProfile); every other end is case B (a unit,
 *    stored as its own typed IOR, READ back only through R4's resolve). Measured at s0: 14 ends = 12 case A + 2 case B
 *    (LinkModel.folder, ScenarioUnitModel.links) — oopPO's count at 09d2982c, derived here independently.
 *  - R3 s3 (spec/model-json.md A3, oopPO ruling at 1d74361b, oopTester-ratified re-scope): ONE derivation, THREE DISJOINT
 *    kinds — case A (Ior family), LINK (target class `Link` or a SUBCLASS of it — by class, never by end name: stored as
 *    its canonical string, path or IOR), case B (every other unit). Measured at s3: 12 A + 1 link + 1 B (LinkModel.folder).
 * (d) OoshUnit: its existing gates (TypedReferences, OoshUnit tests) stay green — nothing new here; its IOR-string arm is R5.
 */
type Ctor = new () => { init(): unknown };
type End = { model: string; name: string; target: string; many: boolean; family: boolean; link: boolean };

const loaded = await new Loaded().init();
const fields = (o: unknown): Record<string, unknown> => o as Record<string, unknown>;
const isModel = (c: unknown): c is new () => Model => typeof c === 'function' && c.prototype instanceof Model;
const models = new Map<string, new () => Model>();
const concrete = new Map<string, Ctor>();
const ends: End[] = [];

/**
 * REAL instances of every part-end target (oopPO ruling 2026-10-14: discovery predates PARTS — fix discovery, never exempt a
 * type): DERIVED by walking the catalogued class models through their generated `partEnds` (attributes, methods, relationships,
 * typeAliases, states → a method's parameters …), never a hand list. A part-end target has no self-initialising `init()`;
 * the catalog already HOLDS its instances.
 */
class PartInstances {
  private found: object[] = [];

  constructor() {}

  init(roots: readonly object[]): this {
    const walk = (m: object): void => {
      for (const end of Object.keys((Reflect.get(m.constructor, 'partEnds') as Record<string, string> | undefined) ?? {})) {
        const value: unknown = Reflect.get(m, end);
        for (const v of Array.isArray(value) ? value : [value]) {
          if (v === null || typeof v !== 'object') continue;
          this.found.push(v);
          walk(v);
        }
      }
    };
    roots.forEach(walk);
    return this;
  }

  /** The first discovered instance OF `type` (its exact class or a subclass), or undefined. */
  of(type: Function): object | undefined {
    return this.found.find((v) => v instanceof type);
  }
}

const parts = new PartInstances().init(loaded.models);

/**
 * An initialized instance of `target` — a STRICT concrete SUBCLASS first when the catalog has one (NodeJSFolder for
 * DefaultFolder, Version for Namespace): storing the declared class itself would survive the by-value `init` trivially and
 * prove nothing about the EXACT class (measured in s0: the case-B read arm passed on DefaultFolder). Else the target itself.
 */
const build = (target: string): unknown => {
  // a whole Ior (A1) is a REAL typed IOR — the empty default renders 'ior:component://:0/', which no IOR grammar parses (pre-existing, disclosed)
  if (target === 'Ior') return Reflect.get(loaded.ctor('Ior') as object, 'parse').call(loaded.ctor('Ior'), 'ior:instance://r3.example:4713/Web4MDA.DefaultFolder.latest/00000000-0000-4000-8000-000000000001');
  const type = loaded.ctor(target) as Function;
  for (const c of [...[...concrete.values()].filter((k) => k.prototype instanceof type), type as Ctor]) {
    try {
      return new c().init();
    } catch {
      // not buildable without arguments — try the next concrete subclass
    }
  }
  const real = parts.of(type); // a PART-end target: a real instance the catalog holds (derived from partEnds)
  if (real !== undefined) return real;
  throw new Error(`ReferencesByIor: no buildable instance of '${target}' in the catalog`);
};
const element = (value: unknown, many: boolean): unknown => (many && Array.isArray(value) ? value[0] : value);

/**
 * BY REFERENCE (AC12 a, Tron ruling C at 58f9eaef): ONE stored value is an IOR string (A1 a whole Ior, B a unit) or the
 * class-TAGGED JSON of an owned IOR part (A2: `{ class: '<ns>.<Name>', ...its model }`) — never a unit's
 * `{model, initialized, heldUnits}`, never an untagged object. A 0..n end is a non-empty array of such values.
 */
const one = (v: unknown): boolean =>
  typeof v === 'string' ||
  (v !== null && typeof v === 'object' && !Array.isArray(v) && typeof Reflect.get(v, 'class') === 'string' && !/"(model|initialized|heldUnits)"/.test(JSON.stringify(v)));
const byReference = (stored: unknown): boolean => (Array.isArray(stored) ? stored.length > 0 && stored.every(one) : one(stored));

/** One end, SET, serialized through JSON TEXT: the model, the value set on the end, and the parsed stored JSON. */
const stored = (end: End): { model: Model; value: unknown; json: Record<string, unknown> } => {
  const M = models.get(end.model);
  if (M === undefined) throw new Error(`fixture: ${end.model}`);
  const model = new M();
  const value = build(end.target);
  fields(model)[end.name] = end.many ? [value] : value;
  return { model, value, json: JSON.parse(JSON.stringify(model)) as Record<string, unknown> };
};

/** The ONE store this gate opens (case B writes the target's own IOR from its profile — spec/ior.md rule 8). */
const store = new ScenarioIndex().init(
  new ScenarioIndexModel().init({
    name: 'r3-store',
    storeOutput: new M1Catalog().init().storeOutputTail(), owners: new M1Catalog().init().ownersByUuid(), // F2: injected from its ONE owner (M1Layout.storeOutputFolder via the catalog), never a literal
    profile: new InternetProfile().init({ name: '', tag: 0, host: 'r3.example', port: 4713, objectKey: null }),
  }),
);

beforeAll(() => {
  for (const c of loaded.models.filter((m) => !m.isAbstract && !m.isInterface)) {
    const k = loaded.ctor(c.name);
    if (typeof k === 'function') concrete.set(c.name, k as Ctor);
    if (isModel(k)) models.set(c.name, k);
  }
  const all: Omit<End, 'family' | 'link'>[] = [];
  for (const [name, M] of models) {
    const keys = new Set(Object.keys(new M().toJSON()));
    for (const r of loaded.models.find((c) => c.name === name)?.relationships ?? []) {
      if (keys.has(r.name)) all.push({ model: name, name: r.name, target: r.target, many: String(r.multiplicity).endsWith('n') });
    }
  }
  // the Ior family: Ior, every target its models reach, and every SUBCLASS of a member (InternetProfile is a TaggedProfile)
  const family = new Set(['Ior']);
  const subclassesOf = (name: string): string[] => {
    const type = loaded.ctor(name);
    return typeof type === 'function' ? [...concrete].filter(([, k]) => k.prototype instanceof type).map(([n]) => n) : [];
  };
  for (let grew = true; grew; ) {
    const before = family.size;
    for (const e of all) if (family.has(e.model.replace(/Model$/, ''))) family.add(e.target);
    for (const member of [...family]) for (const sub of subclassesOf(member)) family.add(sub);
    grew = family.size > before;
  }
  const links = new Set(['Link', ...subclassesOf('Link')]); // A3: a LINK end is classified by its TARGET CLASS, derived — never by an end name
  for (const e of all) ends.push({ ...e, family: family.has(e.target), link: !family.has(e.target) && links.has(e.target) });
  Mof.open(store);
});
afterAll(() => Mof.close());

describe('R3 — references BY REFERENCE (spec/model-json.md Storage form; AC12 as amended at 09d2982c)', () => {
  it('the DERIVED ends are non-vacuous and split into case A (Ior family) and case B (units)', () => {
    expect(ends.length).toBeGreaterThan(10);
    expect(ends.filter((e) => e.family).length).toBeGreaterThan(0);
    expect(ends.filter((e) => !e.family).length).toBeGreaterThan(0);
    expect(ends.filter((e) => e.target === 'Version' || e.target === 'Namespace').every((e) => e.family)).toBe(true); // Version/Namespace are Ior parts (case A)
  });

  it('the BY-REFERENCE predicate is failable: it rejects a by-value write and accepts IOR strings (seed by injection)', () => {
    expect(byReference({ model: {}, initialized: true, heldUnits: [] })).toBe(false); // the by-value write → RED
    expect(byReference([{ model: {} }])).toBe(false);
    expect(byReference(['ior:instance://h:1/Web4MDA.DefaultFolder.latest/u', { model: {} }])).toBe(false);
    expect(byReference('ior:instance://h:1/Web4MDA.DefaultFolder.latest/u')).toBe(true);
    expect(byReference(['ior:instance://h:1/Web4MDA.Link.latest/u'])).toBe(true);
    expect(byReference({ name: 'latest' })).toBe(false); // a part WITHOUT its class tag → RED (the decay would return)
    expect(byReference([{ class: 'Web4MDA.Ior.SecureTransport' }, { name: 'x' }])).toBe(false);
    expect(byReference({ class: 'Web4MDA.Version', model: {}, initialized: true })).toBe(false); // a unit's fields under a tag → RED
    expect(byReference({ class: 'Web4MDA.Version', name: 'latest' })).toBe(true); // A2: an owned part, tagged
    expect(byReference([{ class: 'Web4MDA.Ior.SecureTransport', profile: 0 }])).toBe(true);
  });

  it('(a) EVERY end is stored BY REFERENCE — IOR string(s), or the class-tagged JSON of an owned IOR part; never a unit by value (FLIPPED in R3 s1)', () => {
    const byValue = ends.filter((e) => !byReference(stored(e).json[e.name])).map((e) => `${e.model}.${e.name}`);
    expect(byValue).toEqual([]);
  });

  it('(b) every case-A end round-trips through the JSON TEXT path as its EXACT class — Version and TaggedProfile.components included (FLIPPED in R3 s2)', () => {
    const decayed: string[] = [];
    for (const e of ends.filter((k) => k.family)) {
      try {
        const { json, value } = stored(e);
        const M = models.get(e.model);
        if (M === undefined) throw new Error(`fixture: ${e.model}`);
        const back = element(fields(new M().init(json as never))[e.name], e.many);
        if (back === undefined || back === null || (back as object).constructor !== (element(value, e.many) as object).constructor) decayed.push(`${e.model}.${e.name}`);
      } catch (error) {
        decayed.push(`${e.model}.${e.name}: ${(error as Error).message.slice(0, 80)}`); // a refusal is listed BY NAME, never aborts the arm
      }
    }
    expect(decayed).toEqual([]);
  });

  it("(c) every case-B end stores the target's EXACT own IOR (write side; FLIPPED in R3 s1)", () => {
    const wrong: string[] = [];
    for (const e of ends.filter((k) => !k.family && !k.link)) {
      const { json, value } = stored(e);
      const own = String(Reflect.get(element(value, e.many) as object, 'ownIor'));
      if (element(json[e.name], e.many) !== own) wrong.push(`${e.model}.${e.name}`);
    }
    expect(wrong).toEqual([]);
  });

  it('(A3) every LINK end stores the link\'s CANONICAL STRING — its path or IOR, exactly Link.toString() — and reads back as a Link (spec/model-json.md A3; LANDED GREEN in R3 s3)', () => {
    const linkEnds = ends.filter((e) => e.link);
    expect(linkEnds.length).toBeGreaterThan(0); // non-vacuous
    const kinds = ends.map((e) => [e.family, e.link, !e.family && !e.link].filter(Boolean).length);
    expect(kinds.every((n) => n === 1)).toBe(true); // A, link, B are DISJOINT and COVER every end
    expect(ends.filter((e) => e.family).length + linkEnds.length + ends.filter((e) => !e.family && !e.link).length).toBe(ends.length);
    const Link = loaded.ctor('Link') as Function;
    const wrong: string[] = [];
    for (const e of linkEnds) {
      const M = models.get(e.model);
      if (M === undefined) throw new Error(`fixture: ${e.model}`);
      for (const text of ['Scenario/type/x/a.scenario.json', 'ior:instance://r3.example:4713/Web4MDA.ScenarioUnit.latest/00000000-0000-4000-8000-000000000002']) {
        try {
          const link = Reflect.get(Link, 'parse').call(Link, text) as object;
          if (String(Reflect.get(link, 'ownIor')) === text) wrong.push(`${e.model}.${e.name} own IOR equals ${text}`); // failable: the case-B rule (own IOR) would store something ELSE
          const model = new M();
          fields(model)[e.name] = e.many ? [link] : link;
          const json = JSON.parse(JSON.stringify(model)) as Record<string, unknown>;
          if (element(json[e.name], e.many) !== text) wrong.push(`${e.model}.${e.name} wrote ${JSON.stringify(json[e.name])} for ${text}`);
          const back = element(fields(new M().init(json as never))[e.name], e.many);
          if (!(back instanceof Link) || String(back) !== text) wrong.push(`${e.model}.${e.name} read ${String(back)} for ${text}`);
        } catch (error) {
          wrong.push(`${e.model}.${e.name}: ${(error as Error).message.slice(0, 80)}`); // F4: a throwing end is listed BY NAME, like arm (b) — never aborts the arm
        }
      }
    }
    expect(wrong).toEqual([]);
  });

  // R4 s2b (oopPO ruling A, d670fc71): init keeps a case-B end as a TYPED Ior; the exact unit comes ONLY by `await end.resolve()`
  // (rule 9's one way back) — the ruled assertion change is that await. The units live in a store under THIS component's
  // latest/test/gen (same profile as the file's store, so the IORs match), never the live Scenario/Index nor the repo root.
  it('(c) a case-B end READS back as a typed Ior, and `await end.resolve()` answers its EXACT class (FLIPPED in R4 s2b)', async () => {
    const Ior = loaded.ctor('Ior') as Function;
    const scratch = new ScenarioIndex().init(
      new ScenarioIndexModel().init({
        name: new Scratch().at(import.meta.url).fixture('c-read-store'),
        storeOutput: new M1Catalog().init().storeOutputTail(), owners: new M1Catalog().init().ownersByUuid(), // F2: injected from its ONE owner (M1Layout.storeOutputFolder via the catalog), never a literal
        profile: new InternetProfile().init({ name: '', tag: 0, host: 'r3.example', port: 4713, objectKey: null }),
      }),
    );
    Mof.close(); // ONE store (rule 8): the file's store steps aside for this arm, and comes back in finally
    Mof.open(scratch);
    const decayed: string[] = [];
    try {
      const caseB = ends.filter((k) => !k.family && !k.link);
      expect(caseB.length).toBeGreaterThan(0); // non-vacuous
      for (const e of caseB) {
        try {
          const { json, value } = stored(e);
          const unit = element(value, e.many) as { ownIor: object };
          await scratch.put(unit as never);
          const M = models.get(e.model);
          if (M === undefined) throw new Error(`fixture: ${e.model}`);
          const back = element(fields(new M().init(json as never))[e.name], e.many);
          if (!(back instanceof Ior) || String(back) !== String(unit.ownIor)) {
            decayed.push(`${e.model}.${e.name}: init kept ${String(back)}, not the typed Ior ${String(unit.ownIor)}`);
            continue;
          }
          const exact = (await (back as unknown as { resolve(): Promise<object> }).resolve()) as object;
          if (exact.constructor !== (unit as object).constructor) decayed.push(`${e.model}.${e.name}: resolved ${exact.constructor.name}, stored ${(unit as object).constructor.name}`);
        } catch (error) {
          decayed.push(`${e.model}.${e.name}: ${(error as Error).message.slice(0, 80)}`); // listed BY NAME, never aborts the arm
        }
      }
    } finally {
      Mof.close();
      Mof.open(store);
    }
    expect(decayed).toEqual([]);
  });
});

describe('R3 s2 — A1 components BESIDE the IOR string (spec/ior.md rule 6, READ side; oopTester gate, oopPO F2 GO 2026-10-08)', () => {
  it('a whole Ior WITH a tagged component (SecureTransport) round-trips: stored as its IOR string, the component BESIDE it by its numeric tag, read back as its EXACT class', () => {
    const e = ends.find((k) => k.target === 'Ior');
    if (e === undefined) throw new Error('ReferencesByIor: no end targets Ior (the A1 case is gone - re-derive this gate)');
    const M = models.get(e.model);
    if (M === undefined) throw new Error(`fixture: ${e.model}`);
    const ior = build('Ior') as { profiles: Array<{ components: unknown[] }>; constructor: unknown };
    const ST = loaded.ctor('SecureTransport') as new () => { init(): unknown };
    const component = new ST().init() as { json: Record<string, unknown> };
    ior.profiles[0]?.components.push(component);
    const model = new M();
    fields(model)[e.name] = e.many ? [ior] : ior;
    const json = JSON.parse(JSON.stringify(model)) as Record<string, unknown>;
    expect(typeof element(json[e.name], e.many)).toBe('string'); // A1: the Ior itself is stored as its IOR string
    expect(json[`${e.name}Components`]).toEqual([{ profile: 0, ...component.json }]); // rule 6: BESIDE the string, never inside, never dropped
    const back = element(fields(new M().init(json as never))[e.name], e.many) as { profiles: Array<{ components: object[] }>; constructor: unknown };
    expect(back.constructor).toBe(ior.constructor); // an Ior comes back
    expect(back.profiles[0]?.components.map((c) => c.constructor.name)).toEqual(['SecureTransport']); // its component as its EXACT class
  });
});

/**
 * R5 (plan references-by-IOR; owner oopBashExpert, gate oopTester) — OoshUnit transports the IOR strings: the `.env`
 * unit (spec/oosh-mda.md §4a) carries every reference end BY REFERENCE and BYTE-IDENTICALLY. The cases are the SAME
 * derived ends as R3 (case A Ior family, LINK, case B unit — never a hand list), each SET exactly as `stored(e)` sets it,
 * plus the A1 Ior WITH a tagged component, whose `<end>Components` key travels BESIDE the string (spec/ior.md rule 6).
 */
describe('R5 — OoshUnit transports IOR strings: a model with reference ends round-trips through the .env form BYTE-IDENTICAL', () => {
  type Case = { label: string; end: End; model: Model; M: new () => Model };
  const cases = (): Case[] => {
    const list: Case[] = ends.map((e) => {
      const M = models.get(e.model);
      if (M === undefined) throw new Error(`fixture: ${e.model}`);
      return { label: `${e.model}.${e.name} [${e.family ? 'A' : e.link ? 'LINK' : 'B'}]`, end: e, model: stored(e).model, M };
    });
    const e = ends.find((k) => k.target === 'Ior');
    if (e === undefined) throw new Error('R5: no end targets Ior (the A1 case is gone - re-derive this gate)');
    const M = models.get(e.model);
    if (M === undefined) throw new Error(`fixture: ${e.model}`);
    const ior = build('Ior') as { profiles: Array<{ components: unknown[] }> };
    const ST = loaded.ctor('SecureTransport') as new () => { init(): unknown };
    ior.profiles[0]?.components.push(new ST().init());
    const model = new M();
    fields(model)[e.name] = e.many ? [ior] : ior;
    list.push({ label: `${e.model}.${e.name} [A1 + tagged component]`, end: e, model, M });
    return list;
  };
  /** Every case that does NOT survive render → read → render byte-identically (or is absent / by value in the unit), BY NAME. */
  const broken = (all: Case[], read: (unit: string, c: Case) => Model): string[] => {
    const out: string[] = [];
    for (const c of all) {
      const unit = new OoshUnit().render(c.model);
      const line = unit.split('\n').find((l) => l.startsWith(`${c.end.name}=`));
      if (line === undefined) {
        out.push(`${c.label}: the end is not in the unit`);
        continue;
      }
      if (/"(model|initialized|heldUnits)"/.test(line)) out.push(`${c.label}: stored BY VALUE in the unit`);
      try {
        if (new OoshUnit().render(read(unit, c)) !== unit) out.push(`${c.label}: not byte-identical`);
      } catch (err) {
        out.push(`${c.label}: ${(err as Error).message}`);
      }
    }
    return out;
  };
  const oosh = (unit: string, c: Case): Model => new OoshUnit().parse(unit, new c.M());

  it('every derived end (case A, LINK, case B) and an A1 Ior WITH a tagged component: render → parse → render is BYTE-IDENTICAL', () => {
    const all = cases();
    expect(all.filter((c) => c.end.family).length).toBeGreaterThan(0); // case A present
    expect(all.filter((c) => !c.end.family && !c.end.link).length).toBeGreaterThan(0); // case B present
    expect(broken(all, oosh)).toEqual([]);
  });

  it('is FAILABLE (seed by injection): a reader that DROPS the end REDs every case, BY NAME', () => {
    const all = cases();
    const dropped = broken(all, (unit, c) => oosh(unit.split('\n').filter((l) => !l.startsWith(`${c.end.name}=`)).join('\n'), c));
    expect(dropped.length).toBe(all.length);
    expect(dropped.every((d) => d.endsWith('not byte-identical'))).toBe(true);
  });

  /**
   * AC12d (spec/model-json.md A1-owner, oopPO ruling f73cb653) — `Model` ALONE owns the companion key name. Seeded to
   * answer a DIFFERENT suffix, every case still round-trips byte-identical through JSON (Model.toJSON → Model.init) AND
   * through .env (OoshUnit render → parse): all sites moved together. A site that disagrees with the owner (a hard-coded
   * suffix) REDs BY THAT SITE'S NAME. The writer and the reader sides are seeded INDEPENDENTLY, so a disagreeing READER is
   * reproduced in-process by the real code; a hard-coded WRITER (Model.toJSON ignoring its owner) exists only as a code
   * edit — each per-site hard-coding edit was measured RED by its site name on an isolated clone (commit message).
   */
  const SEEDED = 'Ac12dSeeded';
  const withOwner = <T>(seed: boolean, run: () => T): T => {
    const owner = Model.companionKeyOf;
    if (seed) Model.companionKeyOf = (end: string): string => `${end}${SEEDED}`;
    try {
      return run();
    } finally {
      Model.companionKeyOf = owner;
    }
  };
  /** Every case broken, BY SITE: Model.toJSON must write the key the reader's owner answers; Model.init and OoshUnit.parse must read it. */
  const siteBreaks = (all: Case[], seedWrite: boolean, seedRead: boolean): string[] => {
    const out: string[] = [];
    for (const c of all) {
      const json = JSON.stringify(withOwner(seedWrite, () => c.model.toJSON()));
      const unit = withOwner(seedWrite, () => new OoshUnit().render(c.model));
      const written = withOwner(seedWrite, () => Model.companionKeyOf(c.end.name)); // the key the WRITER's owner answers
      if (c.label.endsWith('[A1 + tagged component]') && !json.includes(`"${written}":`)) out.push(`Model.toJSON: ${c.label}: does not write its owner's key ${written}`);
      try {
        const back = withOwner(seedRead, () => new c.M().init(JSON.parse(json)));
        // byte-identity ALONE is blind here (measured): an unconsumed companion key survives as a stray attribute and is
        // re-emitted verbatim — so the reader must also have CONSUMED it (no own attribute of that name remains)
        if (Object.prototype.hasOwnProperty.call(back, written)) out.push(`Model.init: ${c.label}: left ${written} unconsumed (a stray attribute)`);
        if (JSON.stringify(withOwner(seedWrite, () => back.toJSON())) !== json) out.push(`Model.init: ${c.label}: not byte-identical`);
      } catch (err) {
        out.push(`Model.init: ${c.label}: ${(err as Error).message}`);
      }
      try {
        const back = withOwner(seedRead, () => new OoshUnit().parse(unit, new c.M()));
        if (withOwner(seedWrite, () => new OoshUnit().render(back)) !== unit) out.push(`OoshUnit.parse: ${c.label}: not byte-identical`);
      } catch (err) {
        out.push(`OoshUnit.parse: ${c.label}: ${(err as Error).message}`);
      }
    }
    return out;
  };

  it('AC12d — the owner SEEDED to a different suffix: every case round-trips byte-identical through JSON AND .env, and the SEEDED key is what travels', () => {
    const all = cases();
    const a1 = all.find((c) => c.label.endsWith('[A1 + tagged component]'));
    if (a1 === undefined) throw new Error('AC12d: no A1 case with a tagged component (re-derive this gate)');
    const json = JSON.stringify(withOwner(true, () => a1.model.toJSON()));
    const unit = withOwner(true, () => new OoshUnit().render(a1.model));
    expect(siteBreaks(all, true, true)).toEqual([]); // FIRST: every failure is named by its SITE
    expect(json, 'Model.toJSON: the seeded key must travel (the seed took effect, not vacuous)').toContain(`"${a1.end.name}${SEEDED}":`);
    expect(json, 'Model.toJSON: no site still writes the old spelling').not.toContain(`"${a1.end.name}Components":`);
    expect(unit, 'OoshUnit (.env): the seeded key travels in the unit').toMatch(new RegExp(`^${a1.end.name}${SEEDED}=`, 'm'));
    expect(Model.companionKeyOf(a1.end.name)).toBe(`${a1.end.name}Components`); // restored
  });

  it('AC12d is FAILABLE: readers that disagree with the writer\'s owner RED BY SITE NAME (Model.init, OoshUnit.parse), in both directions; agreement -> GREEN', () => {
    const all = cases();
    const sites = (breaks: string[]): string[] => [...new Set(breaks.map((b) => b.split(':')[0] ?? ''))].sort();
    expect(sites(siteBreaks(all, true, false))).toEqual(['Model.init', 'OoshUnit.parse']); // writer moved, readers hard-coded
    expect(sites(siteBreaks(all, false, true))).toEqual(['Model.init', 'OoshUnit.parse']); // readers moved, writer hard-coded
    expect(siteBreaks(all, false, false)).toEqual([]); // revert -> GREEN
  });
});
