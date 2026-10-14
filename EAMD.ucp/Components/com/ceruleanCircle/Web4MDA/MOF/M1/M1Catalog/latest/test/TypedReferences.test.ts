// test-subject: M1Catalog — H5m-3 rev 3: subject by ASSERTIONS
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { beforeAll, describe, expect, it, onTestFinished } from 'vitest';
import { FileModel } from '../../../../../latest/src/ts/EAM/layer3/FileModel.js';
import { Model } from '../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M1Catalog } from '../src/ts/EAM/layer2/M1Catalog.js';
import { OoshUnit } from '../../../../../OoshUnit/latest/src/ts/EAM/layer2/OoshUnit.js';
import { Generated } from '../../../../../latest/test/Generated.js';
import { Scratch } from '../../../../../latest/test/Scratch.js';
import { EndKinds } from '../../../../../latest/test/EndKinds.js';
import { PartInstances } from '../../../../../latest/test/PartInstances.js';
import { Mof } from '../../../../../latest/src/ts/EAM/layer2/Mof.js';
import { UcpUnit } from '../../../../../latest/src/ts/EAM/layer2/UcpUnit.js';
import { InternetProfile } from '../../../../../Ior/InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { ScenarioIndex } from '../../../../../ScenarioIndex/latest/src/ts/EAM/layer2/ScenarioIndex.js';
import { ScenarioIndexModel } from '../../../../../ScenarioIndex/latest/src/ts/EAM/layer3/ScenarioIndexModel.js';

/**
 * F1 fixture (oopPO ruling 2026-10-08): ONE store, open for THIS test only, plus the catalog ATTACHED. R4-END: the store is ROOTED
 * in THIS component's own `latest/test/gen` (a fixed, wiped Scratch fixture) — a ScenarioIndex is a folder named by its model, so a
 * bare name would be cwd-relative; the live EAMD.ucp/Scenario is never touched.
 */
const openStore = (): { root: string; index: ScenarioIndex } => {
  const root = new Scratch().at(import.meta.url).fixture('r4-end-store');
  const index = new ScenarioIndex().init(new ScenarioIndexModel().init({ name: root, storeOutput: new M1Catalog().init().storeOutputTail(), owners: new M1Catalog().init().ownersByUuid(), profile: new InternetProfile().init({ name: '', tag: 0, host: 'f1.example', port: 4713, objectKey: null }) }));
  Mof.open(index);
  new M1Catalog().init().attach(); // rule 7: the catalog's ClassModels REACH their loaded classes (ownIor, rule 8, needs them)
  onTestFinished(() => Mof.close());
  return { root, index };
};

/** A VALID instance IOR for an Ior-typed end (the empty Ior default is unparseable — disclosed F1). */
const VALID_IOR = 'ior:instance://f1.example:4713/Web4MDA.DefaultFolder.latest/00000000-0000-4000-8000-000000000001';

/**
 * The storage FORM the RULE requires for a stored value (spec/model-json.md Storage form) — decided from DECLARATIONS, NEVER from the
 * writer's live toReference() (an oracle asking the writer agrees with a regressed writer: seed S1, measured GREEN-by-agreement):
 * A1 a whole Ior (its IOR string); A2 an Ior PART, declared by `Ior.parts` (class-tagged JSON); A3 a Link — the ONE canonical-string unit
 * spec A3 names, an EXACT allowance, fail-closed (a new string-stored class is expected as B and goes RED until reviewed); B every other
 * unit (BY REFERENCE: its own typed IOR); 'value' a non-unit.
 */
type Form = 'A1' | 'A2' | 'A3' | 'B' | 'value';
const formOf = (stored: unknown, IorC: Function, LinkC: Function): Form => {
  if (stored instanceof IorC) return 'A1';
  if (!UcpUnit.isUnitClass((stored as object | undefined)?.constructor)) return 'value';
  if ((Reflect.get(IorC, 'parts') as Function[]).some((p) => stored instanceof p)) return 'A2';
  return stored instanceof LinkC ? 'A3' : 'B';
};
const byReference = (stored: unknown, IorC: Function, LinkC: Function): boolean => formOf(stored, IorC, LinkC) === 'B';

/**
 * R4-END predicate (rulings C + A + A3): `got` is the STORED value's EXACT class, by the form it was stored in — A1 the identical IOR
 * string; A2/value the exact class (constructor equality, never instanceof: a subclass is not its declared class); A3 the exact class
 * AND the byte-identical canonical string; B a TYPED Ior whose resolve() is the exact stored unit class (by value = failure). '' = exact.
 */
const exactly = async (got: unknown, stored: unknown, IorC: Function, LinkC: Function): Promise<string> => {
  const want = (stored as object | undefined)?.constructor;
  const name = (v: unknown): string => (v as object | undefined)?.constructor?.name ?? String(v);
  const form = formOf(stored, IorC, LinkC);
  if (form === 'A1') return String(got) === String(stored) ? '' : `came back '${String(got)}', not the stored IOR '${String(stored)}'`;
  if (form === 'B') {
    if (!(got instanceof IorC)) return `a by-reference UNIT end came back BY VALUE (${name(got)}), not as an Ior`;
    const ior = got as unknown as { isTyped: boolean; resolve(): Promise<object> };
    if (!ior.isTyped) return `came back as an UNTYPED Ior '${String(got)}'`;
    const back = await ior.resolve();
    return back.constructor === want ? '' : `resolve() gave ${name(back)}, not the stored ${want?.name}`;
  }
  if ((got as object | undefined)?.constructor !== want) return `came back ${name(got)}, not the stored ${want?.name} (form ${form})`;
  if (form === 'A3' && String(got) !== String(stored)) return `A3: '${String(got)}' is not byte-identical to the stored '${String(stored)}'`;
  return '';
};

/**
 * D2 / Spec 7 AC12 (oopTester I6, red first on 3a2288e) — every concrete MODEL class round-trips through BOTH paths a
 * model travels: the JSON TEXT path `init(JSON.parse(JSON.stringify(m)))` and the OOSH `.env` reader (`OoshUnit`
 * render → parse). NEVER the literal `init(m.toJSON())`: toJSON() hands back the LIVE referenced instances, so that
 * "round-trip" crosses no serialization boundary and is typed by accident (measured: 14/14 typed there, 0/14 through text).
 *  - UNSET reference → no throw (3a2288e: 7 models throw `JSON.stringify(undefined).replaceAll` in OoshUnit.quote);
 *  - SET reference → `instanceof` its DECLARED class (3a2288e: 0 of 14 ends, on both paths — a plain Object, while the
 *    re-rendered TEXT is identical, so a text-equal round-trip is GREEN on the defect).
 * Everything is DERIVED from the catalog, never a hand list: models = concrete classes whose live class extends Model;
 * reference ends = a model's relationship ends whose name is a key of its live `toJSON()` (the rule OoshUnit.parse uses).
 * The storage FORM of a reference (by value / by reference) is NOT asserted — an open Tron decision (oopPO).
 */
type Built = { init(): unknown };
type Ctor = new () => Built;
type ModelCtor = new () => Model;
type Kind = 'exact' | 'derived' | 'refuse' | 'residual';
type End = { model: string; name: string; target: string; many: boolean; kind: Kind; subclasses: string[] };

const KNOWN_THROWERS = ['InternetProfileModel', 'IorModel', 'ObjectKeyModel', 'RepositoryIdModel', 'LinkModel', 'ScenarioIndexModel', 'ScenarioUnitModel'];
const KNOWN_REFERRERS = [...KNOWN_THROWERS, 'TaggedProfileModel']; // wider than the throwers: a collection defaulting to [] never throws, it still decays
// The ends the AC12 amendment (a64bf146 + 5c63ce0f) NAMES — the DERIVED classification must contain them (non-vacuous coverage).
const KNOWN_REFUSING = ['TaggedProfileModel.components'];
const KNOWN_RESIDUALS = ['LinkModel.folder', 'RepositoryIdModel.namespace'];

const catalog = new M1Catalog().init();
const gen = new Generated().init('');
const classes = new Map<string, unknown>();
/** The live class of a catalogued name, asked of the layout (never a pinned path). */
const live = async (name: string): Promise<unknown> => {
  if (!classes.has(name)) {
    const module = (await import(pathToFileURL(resolve(gen.classFile(name, 'ts', `${name}.ts`))).href)) as Record<string, unknown>;
    classes.set(name, module[name]);
  }
  return classes.get(name);
};
const isModel = (c: unknown): c is ModelCtor => typeof c === 'function' && c.prototype instanceof Model;
const fields = (m: Model): Record<string, unknown> => m as unknown as Record<string, unknown>;

const models = new Map<string, ModelCtor>();
const concrete = new Map<string, Ctor>();
const ends: End[] = []; // the REFERENCE ends (the toJSON path)
/** RUN B (plan 2026-10-14 l.68): part ends are case C — judged on the STORE path (put → get), never as toJSON references. */
const partEnds: End[] = [];
/** F2 (oopTester review of 936ad0032): no end leaves the loop uncounted — derived ends and unclassified ends are COUNTED and NAMED. */
const derivedNames: string[] = [];
const unclassifiedNames: string[] = [];
let visited = 0;
let lines = 0; // LINES (generalization, realization, instanceOf, dependency): counted, never judged as ends

const parts = new PartInstances().init(catalog.classes());

/** An instance of `target`: itself when it builds, else the first concrete catalog subclass that does (an abstract target). */
const build = async (target: string): Promise<{ value: unknown; type: Function }> => {
  const type = (await live(target)) as Function;
  for (const [, c] of [[target, type as Ctor] as const, ...[...concrete].filter(([, k]) => k.prototype instanceof type)]) {
    try {
      return { value: new c().init(), type };
    } catch {
      // abstract or not self-initialising — try the next concrete subclass
    }
  }
  const real = parts.of(type); // a PART-end target: a real instance the catalog holds (derived from partEnds)
  if (real !== undefined) return { value: real, type };
  throw new Error(`TypedReferences: no buildable instance of '${target}' in the catalog`);
};

/** Unset-reference failures, BY NAME: each model rendered → parsed → rendered by OoshUnit, and through JSON text. */
const unsetFailures = (types: Map<string, ModelCtor>): string[] => {
  const failures: string[] = [];
  for (const [name, M] of types) {
    try {
      const unit = new OoshUnit().render(new M());
      if (new OoshUnit().render(new OoshUnit().parse(unit, new M())) !== unit) failures.push(`${name} [oosh]: re-render differs`);
    } catch (e) {
      failures.push(`${name} [oosh]: ${(e as Error).constructor.name}: ${(e as Error).message}`);
    }
    try {
      new M().init(JSON.parse(JSON.stringify(new M())));
    } catch (e) {
      failures.push(`${name} [json]: ${(e as Error).constructor.name}: ${(e as Error).message}`);
    }
  }
  return failures;
};

/** Is `value` a typed rehydration of `type` — for a 0..n end, its (single) element. The AC12 predicate. */
const typed = (value: unknown, type: Function, many: boolean): boolean => (many ? Array.isArray(value) && value[0] instanceof type : value instanceof type);
const element = (value: unknown, many: boolean): unknown => (many && Array.isArray(value) ? value[0] : value);

/** AC12 refusal BY NAME: the message names the end (`Model.end`), its abstract target, and EVERY concrete subclass. */
const refusesByName = (message: string, end: End): boolean =>
  message.includes(`${end.model}.${end.name}`) && message.includes(end.target) && end.subclasses.every((s) => message.includes(s));

/** AC12 inverted canary: a stored SUBCLASS instance comes back as the DECLARED class and NOT as the subclass (the disclosed decay). */
const decaysToDeclared = (got: unknown, declared: Function, stored: Function): boolean => got instanceof declared && !(got instanceof stored);

beforeAll(async () => {
  for (const c of catalog.concreteClasses()) {
    const k = await live(c.name);
    if (typeof k === 'function') concrete.set(c.name, k as Ctor);
    if (isModel(k)) models.set(c.name, k);
  }
  for (const [name, M] of models) {
    const kinds = new EndKinds().init(M);
    for (const r of catalog.classNamed(name).relationships) {
      visited += 1;
      if (!EndKinds.isEnd(String(r.kind))) {
        lines += 1;
        continue;
      }
      const derivedKind = kinds.kindOf(r.name);
      if (derivedKind === 'derived') derivedNames.push(`${name}.${r.name}`);
      if (derivedKind === 'unclassified') unclassifiedNames.push(`${name}.${r.name}`);
      if (derivedKind === 'part') partEnds.push({ model: name, name: r.name, target: r.target, many: String(r.multiplicity).endsWith('n'), kind: 'exact', subclasses: [] });
      if (derivedKind !== 'reference') continue;
      const target = (await live(r.target)) as Function;
      const subclasses: string[] = [];
      for (const [n, k] of concrete) if (k.prototype instanceof target) subclasses.push(n);
      const abstract = catalog.classNamed(r.target).isAbstract;
      const kind: Kind = abstract ? (subclasses.length > 1 ? 'refuse' : 'derived') : subclasses.length > 0 ? 'residual' : 'exact';
      ends.push({ model: name, name: r.name, target: r.target, many: String(r.multiplicity).endsWith('n'), kind, subclasses: subclasses.sort() });
    }
  }
});

describe('D2 / Spec 7 AC12 (oopTester I6) — every model round-trips through JSON TEXT and the OOSH reader, references TYPED', () => {
  it('the DERIVED lists are non-vacuous and cover what the brief names: concrete models ⊇ the 7 throwers, reference ends span the 8 referring models', () => {
    expect(models.size).toBeGreaterThan(0);
    for (const name of KNOWN_THROWERS) expect([...models.keys()], `derived models must contain ${name}`).toContain(name);
    expect(ends.length).toBeGreaterThan(0);
    for (const name of KNOWN_REFERRERS) expect(ends.map((e) => e.model), `derived reference ends must include one of ${name}`).toContain(name);
    expect(ends.map((e) => `${e.model}.${e.name}`)).toContain('LinkModel.ior');
    const of = (kind: Kind): string[] => ends.filter((e) => e.kind === kind).map((e) => `${e.model}.${e.name}`);
    for (const n of KNOWN_REFUSING) expect(of('refuse'), `derived REFUSING ends must contain ${n}`).toContain(n);
    for (const n of KNOWN_RESIDUALS) expect(of('residual'), `derived DECLARED-CLASS residual ends must contain ${n}`).toContain(n);
    expect(of('derived').length, 'at least one abstract end with exactly one concrete subclass (IorModel.profiles)').toBeGreaterThan(0);
    // F2: every visited relationship end is in exactly one derived-kind bucket; SKIPPED (unclassified) is 0, BY NAME
    expect(EndKinds.gaps(unclassifiedNames, ends.length + partEnds.length + derivedNames.length + lines, visited), `SKIPPED must be 0: reference ${ends.length} + part ${partEnds.length} + derived ${derivedNames.length} + lines ${lines} of ${visited} visited`).toEqual([]);
  });

  it('F2 is FAILABLE (seed by injection): a derived or unclassified end dropped from the count REDs, an unclassified end REDs BY NAME', () => {
    class SeededModel {
      toJSON(): object {
        return {};
      }
    }
    expect(new EndKinds().init(SeededModel).kindOf('ghost'), 'an end in no partEnds / derivedEnds / toJSON').toBe('unclassified');
    expect(EndKinds.gaps(['SeededModel.ghost'], 0, 1)).toEqual(['SeededModel.ghost: no derived kind (not in partEnds, not in derivedEnds, not a toJSON key)', '1 visited end(s) in no bucket (bucketed 0 of 1)']);
    expect(EndKinds.gaps([], ends.length + partEnds.length + lines, ends.length + partEnds.length + derivedNames.length + lines + 1), 'SEED: the old `continue` - a derived end visited but never counted').not.toEqual([]);
    expect(EndKinds.gaps([], 3, 3), 'unseeded: clean').toEqual([]);
  });

  it('UNSET references: every model round-trips on BOTH paths without a throw (failures named)', () => {
    const failures = unsetFailures(models);
    expect(failures, failures.join(' | ')).toEqual([]);
  });

  // R4-END (oopTester, oopPO window 2026-10-08, rulings C + A): REWRITTEN POSITIVELY — was the by-value-era '…an end with SEVERAL concrete subclasses REFUSES BY NAME' (retired: s2 class tags + R4 by-reference read).
  it('SET references (R3 s2 + R4, rulings C + A): EVERY end of EVERY model comes back as its EXACT stored class on BOTH paths — a part by its class tag, a unit end as a TYPED Ior whose resolve() is the exact stored unit, an Ior end as its identical IOR string; no refusal remains', async () => {
    const { root, index } = openStore();
    expect(root, 'the store is THIS component\'s scratch, never the live EAMD.ucp/Scenario').toMatch(/\/M1Catalog\/latest\/test\/gen\//);
    const IorC = (await live('Ior')) as Function;
    const LinkC = (await live('Link')) as Function;
    const failures: string[] = [];
    const checked: string[] = [];
    for (const [name, M] of models) {
      const own = ends.filter((e) => e.model === name);
      if (own.length === 0) continue;
      const m = new M();
      const stored: Array<{ end: End; value: unknown }> = [];
      for (const end of own) {
        const b = await build(end.target);
        if (end.target === 'Ior') b.value = Reflect.get(b.type, 'parse').call(b.type, VALID_IOR);
        if (byReference(b.value, IorC, LinkC)) await index.put(b.value as UcpUnit); // by reference: the unit lives IN the scratch store
        fields(m)[end.name] = end.many ? [b.value] : b.value; // ALL ends set at once: an unset neighbour would throw and MASK this check
        stored.push({ end, value: b.value });
      }
      const paths: Array<[string, () => Model]> = [
        ['json', () => new M().init(JSON.parse(JSON.stringify(m)))],
        ['oosh', () => new OoshUnit().parse(new OoshUnit().render(m), new M())],
      ];
      for (const [path, roundTrip] of paths) {
        let back: Model;
        try {
          back = roundTrip();
        } catch (e) {
          failures.push(`${name} [${path}]: ${(e as Error).constructor.name}: ${(e as Error).message}`);
          continue;
        }
        for (const { end, value } of stored) {
          checked.push(`${name}.${end.name} [${path}]`);
          const why = await exactly(element(fields(back)[end.name], end.many), value, IorC, LinkC);
          if (why !== '') failures.push(`${name}.${end.name}${end.many ? '[]' : ''} [${path}]: ${why}`);
        }
      }
    }
    expect(failures, failures.join(' | ')).toEqual([]);
    expect(checked.length, 'non-vacuous: every DERIVED end checked on BOTH paths').toBe(ends.length * 2);
  });

  // RUN B (plan 2026-10-14 l.68, oopPO): a PART end is case C — typed on the STORE path, the path a part actually travels (rule C).
  it('PART ends (case C, rule C): a model put on the STORE path reads back through get() with every part as its EXACT class (CHECKED = TOTAL)', async () => {
    const { index } = openStore();
    expect(partEnds.length, 'non-vacuous: part ends derived from the generated partEnds').toBeGreaterThan(0);
    const failures: string[] = [];
    const checked: string[] = [];
    for (const e of partEnds) {
      try {
        const M = models.get(e.model);
        if (M === undefined) throw new Error(`fixture: ${e.model}`);
        const part = parts.of((await live(e.target)) as Function); // R2: the EXACT target class first
        if (part === undefined) throw new Error(`no part instance of '${e.target}' in the catalog (discovery from partEnds)`);
        const m = new M();
        fields(m)[e.name] = e.many ? [part] : part;
        await index.put(m);
        const back = (await index.get(m.uuid)).unit as Model;
        const got = element(fields(back)[e.name], e.many) as object | undefined;
        if (got?.constructor !== part.constructor) failures.push(`${e.model}.${e.name}: came back ${got?.constructor?.name ?? String(got)}, not the stored ${part.constructor.name}`);
        checked.push(`${e.model}.${e.name}`);
      } catch (error) {
        failures.push(`${e.model}.${e.name}: ${(error as Error).message.slice(0, 120)}`); // BY NAME, never aborts the arm
      }
    }
    expect(failures, failures.join(' | ')).toEqual([]);
    expect(checked.length, 'CHECKED = TOTAL for case C').toBe(partEnds.length);
  });

  // R4-END (oopTester, oopPO window 2026-10-08, rulings C + A): REWRITTEN POSITIVELY — was the by-value-era INVERTED CANARIES '…a stored SUBCLASS comes back as the DECLARED class' (retired: s2 Version by class tag, R4 NodeJSFolder by typed Ior).
  it('AC12 residuals RETIRED (R3 s2 + R4): a stored SUBCLASS on a declared-class end comes back as the EXACT subclass on BOTH paths, never the declared class — LinkModel.folder <- NodeJSFolder (typed Ior, resolve) and RepositoryIdModel.namespace <- Version (class tag) are exercised', async () => {
    const { index } = openStore();
    const IorC = (await live('Ior')) as Function;
    const LinkC = (await live('Link')) as Function;
    const residual = ends.filter((e) => e.kind === 'residual');
    const checked: string[] = [];
    const failures: string[] = [];
    for (const end of residual) {
      const M = models.get(end.model);
      if (M === undefined) continue;
      for (const subName of end.subclasses) {
        const Sub = concrete.get(subName);
        if (Sub === undefined) continue;
        let stored: unknown;
        try {
          stored = new Sub().init();
        } catch {
          continue; // not self-initialising — not storable as a value
        }
        const m = new M();
        for (const other of ends.filter((e) => e.model === end.model)) {
          const b = await build(other.target);
          if (other.target === 'Ior') b.value = Reflect.get(b.type, 'parse').call(b.type, VALID_IOR);
          if (byReference(b.value, IorC, LinkC)) await index.put(b.value as UcpUnit);
          fields(m)[other.name] = other.many ? [b.value] : b.value;
        }
        if (byReference(stored, IorC, LinkC)) await index.put(stored as UcpUnit); // the stored SUBCLASS unit lives IN the scratch store
        fields(m)[end.name] = end.many ? [stored] : stored;
        const paths: Array<[string, () => Model]> = [
          ['json', () => new M().init(JSON.parse(JSON.stringify(m)))],
          ['oosh', () => new OoshUnit().parse(new OoshUnit().render(m), new M())],
        ];
        for (const [path, roundTrip] of paths) {
          const got = element(fields(roundTrip())[end.name], end.many);
          checked.push(`${end.model}.${end.name} <- ${subName} [${path}]`);
          const why = await exactly(got, stored, IorC, LinkC);
          if (why !== '') failures.push(`${end.model}.${end.name} <- ${subName} [${path}]: ${why} — the declared-class residual is BACK`);
        }
      }
    }
    for (const named of ['LinkModel.folder <- NodeJSFolder', 'RepositoryIdModel.namespace <- Version']) {
      expect(checked.some((c) => c.startsWith(named)), `canary must exercise the amendment's named residual ${named}`).toBe(true);
    }
    expect(failures, failures.join(' | ')).toEqual([]);
  });

  it('AC12 seeds by INJECTION (failability of the refusal + canary predicates): fabricated wrong inputs are REJECTED, the right ones accepted', () => {
    const end: End = { model: 'TaggedProfileModel', name: 'components', target: 'TaggedComponent', many: true, kind: 'refuse', subclasses: ['SecureTransport', 'UnknownTaggedComponent'] };
    const right = 'TaggedProfileModel.components: TaggedComponent is abstract with several concrete subclasses (SecureTransport, UnknownTaggedComponent)';
    expect(refusesByName(right, end)).toBe(true);
    expect(refusesByName('init refused', end), 'SEED: a refusal that names nothing').toBe(false);
    expect(refusesByName(right.replace('UnknownTaggedComponent', ''), end), 'SEED: a subclass left unnamed').toBe(false);
    expect(refusesByName(right.replace('TaggedProfileModel.components', 'components'), end), 'SEED: the end not qualified by its model').toBe(false);
    class Declared {}
    class Stored extends Declared {}
    expect(decaysToDeclared(new Declared(), Declared, Stored)).toBe(true);
    expect(decaysToDeclared(new Stored(), Declared, Stored), 'SEED: a discriminator landed — the subclass survives').toBe(false);
    expect(decaysToDeclared({}, Declared, Stored), 'SEED: a plain object').toBe(false);
  });

  it('R4-END seeds by INJECTION (failability of formOf + exactly, oopTester): every wrong read-back is REJECTED by name, the right ones accepted', async () => {
    openStore(); // the catalog attached + a scratch store: the live classes resolve exactly as in the gates above
    const IorC = (await live('Ior')) as Function;
    const LinkC = (await live('Link')) as Function;
    const parse = (text: string): unknown => Reflect.get(IorC, 'parse').call(IorC, text);
    const NodeJSFolder = (await live('NodeJSFolder')) as Ctor;
    const Version = (await live('Version')) as Ctor;
    const Namespace = (await live('Namespace')) as Ctor;
    const unit = new NodeJSFolder().init();
    expect(formOf(unit, IorC, LinkC), 'a non-part unit is stored BY REFERENCE').toBe('B');
    expect(await exactly(new NodeJSFolder().init(), unit, IorC, LinkC), 'SEED: a B unit read back BY VALUE (even the right class)').toMatch(/came back BY VALUE/);
    expect(await exactly(parse('ior:instance://f1.example:4713/00000000-0000-4000-8000-000000000002'), unit, IorC, LinkC), 'SEED: an UNTYPED legacy Ior').toMatch(/UNTYPED/);
    const part = new Version().init();
    expect(formOf(part, IorC, LinkC), 'an Ior part is class-tagged').toBe('A2');
    expect(await exactly(new Version().init(), part, IorC, LinkC), 'the right part').toBe('');
    expect(await exactly(new Namespace().init(), part, IorC, LinkC), 'SEED: a part read back as its DECLARED class').toMatch(/came back Namespace, not the stored Version/);
    const ior = parse(VALID_IOR);
    expect(formOf(ior, IorC, LinkC), 'a whole Ior').toBe('A1');
    expect(await exactly(parse(VALID_IOR), ior, IorC, LinkC), 'the identical IOR string').toBe('');
    expect(await exactly(parse(VALID_IOR.replace(/1$/, '2')), ior, IorC, LinkC), 'SEED: a different IOR string').toMatch(/not the stored IOR/);
  });

  it('AC12 seed "a reader that returns a plain object" → RED: the typed predicate rejects a plain object and accepts a real instance', async () => {
    const b = await build('Ior');
    expect(typed(b.value, b.type, false)).toBe(true);
    expect(typed(JSON.parse(JSON.stringify(b.value)), b.type, false)).toBe(false);
    expect(typed([b.value], b.type, true)).toBe(true);
    expect(typed([JSON.parse(JSON.stringify(b.value))], b.type, true)).toBe(false);
  });

  it('AC12 seed by INJECTION → RED BY NAME: a stub model whose serialization THROWS is reported with the model\'s name; the unseeded base is clean', () => {
    // The seed INJECTS its own fault into a stub (oopPO rule, I6) — it never relies on the product still crashing on an unset reference.
    class SeededThrowingModel extends FileModel {
      constructor() {
        super();
      }

      override toJSON(): never {
        throw new TypeError('SEEDED: injected serialization fault');
      }
    }
    expect(unsetFailures(new Map([['FileModel', FileModel as ModelCtor]]))).toEqual([]);
    const seeded = unsetFailures(new Map([['SeededThrowingModel', SeededThrowingModel as ModelCtor]]));
    expect(seeded.length, 'the injected fault must surface').toBeGreaterThan(0);
    for (const f of seeded) expect(f, 'every failure is reported BY NAME').toMatch(/^SeededThrowingModel \[(oosh|json)\]: /);
    expect(seeded, 'the JSON TEXT path reports the injected fault').toContain('SeededThrowingModel [json]: TypeError: SEEDED: injected serialization fault');
  });

  // R3-END (oopTester, oopPO window 2026-10-08): REWRITTEN POSITIVELY — was the by-value-era 'the literal init(m.toJSON()) is NOT an oracle: it hands back the SAME live instance' (retired by s1).
  it('init(m.toJSON()) IS an oracle now (R3 s1): toJSON hands back the BY-REFERENCE stored form, so init returns a NEW Ior carrying the SAME reference — never the live instance — exactly like the JSON TEXT path', async () => {
    const Link = models.get('LinkModel');
    expect(Link).toBeDefined();
    if (Link === undefined) return;
    const m = new Link();
    const b = await build('Ior');
    b.value = Reflect.get(b.type, 'parse').call(b.type, 'ior:instance://f1.example:4713/Web4MDA.DefaultFolder.latest/00000000-0000-4000-8000-000000000001'); // a VALID Ior; the empty default renders the unparseable 'ior:component://:0/' (disclosed)
    fields(m)['ior'] = b.value;
    const viaObject = fields(new Link().init(m.toJSON() as never))['ior'];
    const viaText = fields(new Link().init(JSON.parse(JSON.stringify(m))))['ior'];
    expect(viaObject).not.toBe(b.value); // no live instance crosses the boundary any more
    expect(viaObject instanceof b.type).toBe(true); // an Ior comes back
    expect(String(viaObject)).toBe(String(b.value)); // carrying the SAME reference
    expect(String(viaText)).toBe(String(viaObject)); // the object path IS the text path
  });
});
