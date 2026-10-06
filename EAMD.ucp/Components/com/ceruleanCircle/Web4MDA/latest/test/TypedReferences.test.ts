import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { FileModel } from '../src/ts/EAM/layer3/FileModel.js';
import { Model } from '../src/ts/EAM/layer3/Model.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { OoshUnit } from '../../OoshUnit/latest/src/ts/EAM/layer2/OoshUnit.js';
import { Generated } from './Generated.js';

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
type End = { model: string; name: string; target: string; many: boolean };

const KNOWN_THROWERS = ['InternetProfileModel', 'IorModel', 'ObjectKeyModel', 'RepositoryIdModel', 'LinkModel', 'ScenarioIndexModel', 'ScenarioUnitModel'];
const KNOWN_REFERRERS = [...KNOWN_THROWERS, 'TaggedProfileModel']; // wider than the throwers: a collection defaulting to [] never throws, it still decays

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
const ends: End[] = [];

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

beforeAll(async () => {
  for (const c of catalog.concreteClasses()) {
    const k = await live(c.name);
    if (typeof k === 'function') concrete.set(c.name, k as Ctor);
    if (isModel(k)) models.set(c.name, k);
  }
  for (const [name, M] of models) {
    const keys = new Set(Object.keys(new M().toJSON()));
    for (const r of catalog.classNamed(name).relationships) {
      if (keys.has(r.name)) ends.push({ model: name, name: r.name, target: r.target, many: String(r.multiplicity).endsWith('n') });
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
  });

  it('UNSET references: every model round-trips on BOTH paths without a throw (failures named)', () => {
    const failures = unsetFailures(models);
    expect(failures, failures.join(' | ')).toEqual([]);
  });

  it('SET references: every reference end rehydrates as an instance of its DECLARED class, on the JSON TEXT path AND the OOSH reader', async () => {
    const failures: string[] = [];
    for (const [name, M] of models) {
      const own = ends.filter((e) => e.model === name);
      if (own.length === 0) continue;
      const m = new M();
      const declared: Array<{ end: End; type: Function }> = [];
      for (const end of own) {
        const b = await build(end.target);
        fields(m)[end.name] = end.many ? [b.value] : b.value; // ALL ends set at once: an unset neighbour would throw and MASK this check
        declared.push({ end, type: b.type });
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
        for (const { end, type } of declared) {
          const got = fields(back)[end.name];
          if (!typed(got, type, end.many)) {
            const sample = end.many && Array.isArray(got) ? got[0] : got;
            failures.push(`${name}.${end.name}${end.many ? '[]' : ''} [${path}]: ${Object.getPrototypeOf(sample ?? {})?.constructor?.name ?? 'null'} not ${end.target}`);
          }
        }
      }
    }
    expect(failures, failures.join(' | ')).toEqual([]);
  });

  it('AC12 seed "a reader that returns a plain object" → RED: the typed predicate rejects a plain object and accepts a real instance', async () => {
    const b = await build('Ior');
    expect(typed(b.value, b.type, false)).toBe(true);
    expect(typed(JSON.parse(JSON.stringify(b.value)), b.type, false)).toBe(false);
    expect(typed([b.value], b.type, true)).toBe(true);
    expect(typed([JSON.parse(JSON.stringify(b.value))], b.type, true)).toBe(false);
  });

  it('AC12 seed "JSON.stringify(undefined).replaceAll" → RED BY NAME: an unset reference on a seeded model is reported with the model\'s name; the unseeded base is clean', () => {
    class SeededUnsetReferenceModel extends FileModel {
      seededReference: object | undefined = undefined; // an object-valued attribute left unset — the D2 crash shape
      constructor() {
        super();
      }
    }
    expect(unsetFailures(new Map([['FileModel', FileModel as ModelCtor]]))).toEqual([]);
    const seeded = unsetFailures(new Map([['SeededUnsetReferenceModel', SeededUnsetReferenceModel as ModelCtor]]));
    expect(seeded.join(' | ')).toMatch(/^SeededUnsetReferenceModel \[oosh\]: TypeError: .*replaceAll/);
  });

  it('the literal init(m.toJSON()) is NOT an oracle: it hands back the SAME live instance (no serialization boundary crossed)', async () => {
    const Link = models.get('LinkModel');
    expect(Link).toBeDefined();
    if (Link === undefined) return;
    const m = new Link();
    const b = await build('Ior');
    fields(m)['ior'] = b.value;
    expect(fields(new Link().init(m.toJSON() as never))['ior']).toBe(b.value);
    expect(fields(new Link().init(JSON.parse(JSON.stringify(m))))['ior']).not.toBe(b.value);
  });
});
