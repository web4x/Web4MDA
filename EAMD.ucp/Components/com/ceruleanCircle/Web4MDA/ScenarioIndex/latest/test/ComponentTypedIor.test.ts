// test-subject: ScenarioIndex — IORs typed by the COMPONENT, not the model (plan 2026-10-11-namespace-root-and-component-typed-iors.md P4, rulings 3, 5, 6)
import { existsSync, lstatSync, readdirSync, readFileSync, readlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Ior } from '../../../Ior/latest/src/ts/EAM/layer2/Ior.js';
import { InternetProfile } from '../../../Ior/InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { Model } from '../../../latest/src/ts/EAM/layer3/Model.js';
import { Mof } from '../../../latest/src/ts/EAM/layer2/Mof.js';
import { UcpUnit } from '../../../latest/src/ts/EAM/layer2/UcpUnit.js';
import { Scratch } from '../../../latest/test/Scratch.js';
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../../../MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { ScenarioIndex } from '../src/ts/EAM/layer2/ScenarioIndex.js';
import { ScenarioIndexModel } from '../src/ts/EAM/layer3/ScenarioIndexModel.js';

/** One stored unit as the audit reads it: its uuid and its stored IOR text. */
type StoredUnit = { uuid: string; ior: string };

/**
 * The P4 audit of ONE stored IOR (plan P4 gate 1): its `<ns>.<Name>.<version>` names an EXISTING
 * `EAMD.ucp/Components/<ns as folders>/<Name>/<version>/` folder AND a loaded UcpComponent — never a Model class.
 * Answers one violation line per offending unit, naming its uuid; [] is green. The SAME checker reads the real store and the seed.
 */
class StoredIorAudit {
  constructor() {}
  violations(units: StoredUnit[]): string[] {
    const out: string[] = [];
    for (const u of units) {
      const ior = Ior.parse(u.ior);
      if (!ior.isTyped) {
        out.push(`${u.uuid}: untyped IOR`);
        continue;
      }
      const ns = ior.typeId?.namespace?.path ?? '';
      const name = ior.typeId?.name ?? '';
      const version = ior.typeId?.version?.name ?? '';
      const key = Mof.key(ns, name);
      const folder = `EAMD.ucp/Components/${ns.split('.').join('/')}/${name}/${version}`;
      const type = Mof.loadedClass(key);
      if (!existsSync(folder)) out.push(`${u.uuid}: ${key}.${version} names no component folder (${folder})`);
      else if (Model.isModelClass(type) || !UcpUnit.isUnitClass(type)) out.push(`${u.uuid}: ${key} is not a loaded UcpComponent`);
    }
    return out;
  }
}

/** The real store, read from disk (ground truth): every Index unit and every type/ link. */
class RealStore {
  private root = 'EAMD.ucp/Scenario';
  constructor() {}
  units(): StoredUnit[] {
    return this.files(`${this.root}/Index`).filter((f) => f.endsWith('.scenario.json')).map((f) => ({ uuid: f.split('/').pop()?.slice(0, 36) ?? '', ior: String(JSON.parse(readFileSync(f, 'utf8')).ior) }));
  }
  links(): string[] {
    return this.files(`${this.root}/type`).filter((f) => lstatSync(f).isSymbolicLink());
  }
  private files(dir: string): string[] {
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? this.files(join(dir, e.name)) : [join(dir, e.name)]));
  }
}

/**
 * The type/ projection audit (plan P4 gate 4 + Verification): every link sits in `type/<component path>/<version>/` where
 * `EAMD.ucp/Components/<component path>/<version>` EXISTS (a component folder — never a `…Model` type), points at an
 * existing Index unit, and type/ ↔ Index is a BIJECTION by uuid. Answers violation lines; [] is green.
 */
class TypeProjectionAudit {
  constructor() {}
  violations(links: string[], indexUuids: string[]): string[] {
    const out: string[] = [];
    const seen = new Map<string, number>();
    for (const link of links) {
      const rel = link.split('EAMD.ucp/Scenario/type/')[1] ?? '';
      const parts = rel.split('/');
      const file = parts.pop() ?? '';
      const uuid = file.replace(/\.scenario\.json$/, '').slice(-36);
      seen.set(uuid, (seen.get(uuid) ?? 0) + 1);
      if (!existsSync(`EAMD.ucp/Components/${parts.join('/')}`)) out.push(`${rel}: type folder names no component folder`);
      if (!existsSync(resolve(dirname(link), readlinkSync(link)))) out.push(`${rel}: dangling link`);
    }
    for (const uuid of indexUuids) if ((seen.get(uuid) ?? 0) !== 1) out.push(`${uuid}: ${seen.get(uuid) ?? 0} type links (bijection wants 1)`);
    for (const uuid of seen.keys()) if (!indexUuids.includes(uuid)) out.push(`${uuid}: a type link with no Index unit`);
    return out;
  }
}

describe('P4 — a stored model\'s IOR is typed by the COMPONENT incorporating it (plan 2026-10-11 rulings 3, 5, 6)', () => {
  let catalog: M1Catalog;
  let index: ScenarioIndex;
  let root = '';
  const profile = 'p4.example:4714';

  beforeAll(async () => {
    await M1Catalog.load();
    catalog = new M1Catalog().init();
    await M1Layout.load(catalog); // every incorporating component's REAL class loaded explicitly
    catalog.attach();
    root = new Scratch().at(import.meta.url).fixture('p4-store');
    index = new ScenarioIndex().init(
      new ScenarioIndexModel().init({
        name: root,
        storeOutput: catalog.storeOutputTail(),
        owners: Object.fromEntries(Object.entries(catalog.ownersByUuid()).filter(([uuid]) => uuid !== catalog.classNamed('M2AbstractAttribute').uuid)), // the SUBJECT's owner key is NOT injected (oopPO P5: uuid-keyed) — scenariosOf answers '' for it
        profile: new InternetProfile().init({ name: '', tag: 0, host: 'p4.example', port: 4714, objectKey: undefined }),
      }),
    );
    Mof.open(index);
  });
  afterAll(() => Mof.close());

  let subjectModel: ClassModel | undefined = undefined;
  /**
   * A COPY of a catalogued class WITH import/method/relationship parts, its owner key NOT injected into this scratch index
   * (beforeAll; oopPO P5 — the key is uuid-keyed, derived, never authored): ScenarioIndex.scenariosOf answers '' for it, so
   * put() writes NO (b) part links — this scratch store's home root is the repo it sits in, and a gate
   * never real-writes into a served component tree (measured: the uncopied class re-pointed 9 real model/scenarios links).
   */
  const subject = (): ClassModel => {
    if (subjectModel !== undefined) return subjectModel;
    const c = catalog.classes().find((x) => x.name === 'M2AbstractAttribute');
    if (c === undefined) throw new Error('fixture: M2AbstractAttribute not catalogued');
    subjectModel = new ClassModel().init({ ...c.toJSON() });
    return subjectModel;
  };

  it('the subject writes NO (b) part links into the real component tree: its scenarios root is empty', () => {
    expect(index.scenariosOf(subject())).toBe('');
  });
  const storedIorOf = (uuid: string): string => String(JSON.parse(readFileSync(`${root}/${index.pathOf(uuid)}`, 'utf8')).ior);

  it('put: the stored ClassModel is typed …MOF.M2.M2AbstractClass.latest with the MODEL\'s uuid; every part by ITS incorporating component', async () => {
    const c = subject();
    await index.put(c);
    expect(storedIorOf(c.uuid)).toBe(`ior:instance://${profile}/com.ceruleanCircle.Web4MDA.MOF.M2.M2AbstractClass.latest/${c.uuid}`);
    // U1 S3 ruling (oopPO 2026-10-14, cond 2): no import part is STORED any more (imports are derived from the dependency units,
    // which are relationships - typed by M2AbstractRelationship below); the subject carries none, asserted, never silently skipped
    expect(c.imports, 'U1 S3: a stored ClassModel carries no authored import').toEqual([]);
    expect(c.relationships.some((r) => r.kind === 'dependency'), 'U1 S3: its dependency units ARE stored, as relationships').toBe(true);
    const parts: Array<[string, { uuid: string }[]]> = [['M2AbstractMethod', c.methods], ['M2AbstractRelationship', c.relationships]];
    for (const [component, members] of parts) {
      expect(members.length, component).toBeGreaterThan(0);
      for (const p of members) expect(storedIorOf(p.uuid), component).toBe(`ior:instance://${profile}/com.ceruleanCircle.Web4MDA.MOF.M2.${component}.latest/${p.uuid}`);
    }
  });

  it('get(uuid) rehydrates EXACTLY the named component; its .unit is the ClassModel, JSON-equal to the one put (ruling 5)', async () => {
    const c = subject();
    const back = await index.get(c.uuid);
    expect(back.constructor.name).toBe('M2AbstractClass');
    expect(back).toBeInstanceOf(UcpUnit);
    const model = back.unit;
    expect(model).toBeInstanceOf(ClassModel);
    expect(JSON.parse(JSON.stringify(model))).toEqual(JSON.parse(JSON.stringify(c)));
  });

  it('Ior.resolve() rehydrates EXACTLY the component the IOR names, .unit JSON-equal (ruling 5, rule 9)', async () => {
    const c = subject();
    const back = await Ior.parse(storedIorOf(c.uuid)).resolve();
    expect(back.constructor).toBe(Mof.loadedClassNamed('M2AbstractClass'));
    expect(JSON.parse(JSON.stringify((back as UcpUnit).unit))).toEqual(JSON.parse(JSON.stringify(c)));
  });

  it('a LEGACY model-typed IOR is REFUSED by name — never re-typed (ruling 6): resolve on the current-namespace model type', async () => {
    const c = subject();
    await expect(Ior.parse(`ior:instance://${profile}/com.ceruleanCircle.Web4MDA.ClassModel.latest/${c.uuid}`).resolve()).rejects.toThrow(
      "Ior.resolve: 'com.ceruleanCircle.Web4MDA.ClassModel' names a MODEL, not the component incorporating it — a legacy model-typed IOR is refused by name, never re-typed (ior.md rule 9, plan 2026-10-11 ruling 6)",
    );
  });

  it('… and the old pre-P2 namespace form Web4MDA.ClassModel.latest names an unknown class → refused by name', async () => {
    const c = subject();
    await expect(Ior.parse(`ior:instance://${profile}/Web4MDA.ClassModel.latest/${c.uuid}`).resolve()).rejects.toThrow("Ior.resolve: 'Web4MDA.ClassModel' is not a loaded class");
  });

  it('… and a stored file still carrying a model-typed IOR is refused by get(uuid) BY NAME (seed in the scratch store, then reverted)', async () => {
    const c = subject();
    const path = `${root}/${index.pathOf(c.uuid)}`;
    const original = readFileSync(path, 'utf8');
    const stored = JSON.parse(original);
    stored.ior = `ior:instance://${profile}/com.ceruleanCircle.Web4MDA.ClassModel.latest/${c.uuid}`;
    writeFileSync(path, JSON.stringify(stored, null, 2));
    try {
      await expect(index.get(c.uuid)).rejects.toThrow(`ScenarioIndex.get: the stored IOR of '${c.uuid}' names the MODEL 'com.ceruleanCircle.Web4MDA.ClassModel', not the component incorporating it — a legacy model-typed IOR is refused by name, never re-typed (ior.md rule 9, plan 2026-10-11 ruling 6)`);
    } finally {
      writeFileSync(path, original);
    }
    expect((await index.get(c.uuid)).constructor.name).toBe('M2AbstractClass');
  });

  it('REAL STORE (derived, every unit): every stored IOR names an EXISTING component folder below EAMD.ucp/Components and a loaded UcpComponent', () => {
    const units = new RealStore().units();
    expect(units.length, 'the real store is non-empty').toBeGreaterThan(1000);
    expect(new StoredIorAudit().violations(units)).toEqual([]);
  });

  it('… is failable through the SAME audit: a seeded model-typed IOR is RED naming its uuid', () => {
    const uuid = crypto.randomUUID();
    expect(new StoredIorAudit().violations([{ uuid: uuid, ior: `ior:instance://localhost:8080/com.ceruleanCircle.Web4MDA.ClassModel.latest/${uuid}` }])).toEqual([
      `${uuid}: com.ceruleanCircle.Web4MDA.ClassModel.latest names no component folder (EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ClassModel/latest)`,
    ]);
  });

  it('REAL STORE: every type/ link sits under an EXISTING component folder (never a …Model type), resolves, and type/ ↔ Index is a bijection', () => {
    const store = new RealStore();
    const units = store.units();
    const links = store.links();
    expect(links.length).toBe(units.length);
    expect(new TypeProjectionAudit().violations(links, units.map((u) => u.uuid))).toEqual([]);
  });

  it('… is failable: a missing link is RED by uuid, and a model-typed type folder is no component folder', () => {
    const uuid = crypto.randomUUID();
    expect(new TypeProjectionAudit().violations([], [uuid])).toEqual([`${uuid}: 0 type links (bijection wants 1)`]);
    expect(existsSync('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ClassModel/latest')).toBe(false); // the pre-P4 type folder names no component
  });
});
