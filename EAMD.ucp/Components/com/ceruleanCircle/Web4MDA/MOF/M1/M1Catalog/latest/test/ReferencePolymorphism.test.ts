// test-subject: M1Catalog — H5m-3 rev 3: subject by ASSERTIONS
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { beforeAll, describe, expect, it, onTestFinished } from 'vitest';
import { Model } from '../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M1Catalog } from '../src/ts/EAM/layer2/M1Catalog.js';
import { M2TypescriptClass } from '../../../../M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { OoshUnit } from '../../../../../OoshUnit/latest/src/ts/EAM/layer2/OoshUnit.js';
import { Generated } from '../../../../../latest/test/Generated.js';
import { Scratch } from '../../../../../latest/test/Scratch.js';
import { Mof } from '../../../../../latest/src/ts/EAM/layer2/Mof.js';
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
  const index = new ScenarioIndex().init(new ScenarioIndexModel().init({ name: root, storeOutput: new M1Catalog().init().storeOutputTail(), owners: new M1Catalog().init().ownersByUuid(), profile: new InternetProfile().init({ name: '', tag: 0, host: 'f1.example', port: 4713, objectKey: undefined }) }));
  Mof.open(index);
  new M1Catalog().init().attach(); // rule 7: the catalog's ClassModels REACH their loaded classes (ownIor, rule 8, needs them)
  onTestFinished(() => Mof.close());
  return { root, index };
};

/**
 * I6.5 — Spec 7 AC12 POLYMORPHIC reference ends (amendment a64bf146; mechanism ruling 75c82049), built by oopBashExpert.
 * The by-value JSON of a referenced component carries no type discriminator, so the rehydrated class is RESOLVED AT
 * GENERATION TIME by the catalog (`M1Catalog.referenceEnds`) and rendered into each XModel as `static get referenceEnds()`;
 * `Model.init` reads it. Every rule is gated on BOTH paths a model travels (JSON TEXT and the OOSH `.env` reader):
 *  - exact / derived-unique (`IorModel.profiles` → the ONLY concrete `TaggedProfile`, `InternetProfile`);
 *  - refused BY NAME (`TaggedProfileModel.components` → `TaggedComponent`, several concrete subclasses);
 *  - declared-class residual as an INVERTED CANARY (a stored `NodeJSFolder` comes back as `DefaultFolder`);
 *  - a stored component that HOLDS units is refused by name (by value would drop them); generation fails BY NAME for an
 *    abstract target with NO concrete subclass.
 * Classes are the LIVE ones, asked of the layout (never a pinned path).
 */
type Rebuilt = Record<string, unknown>;
type Built = new () => { init(json?: unknown): unknown };

const catalog = new M1Catalog().init();
const gen = new Generated().init('');
const classes = new Map<string, unknown>();
const live = async (name: string): Promise<unknown> => {
  if (!classes.has(name)) {
    const module = (await import(pathToFileURL(resolve(gen.classFile(name, 'ts', `${name}.ts`))).href)) as Record<string, unknown>;
    classes.set(name, module[name]);
  }
  return classes.get(name);
};
const model = async (name: string): Promise<new () => Model> => (await live(name)) as new () => Model;
const component = async (name: string): Promise<Built> => (await live(name)) as Built;
const fields = (m: Model): Rebuilt => m as unknown as Rebuilt;

/** The two paths a model travels — never the literal init(m.toJSON()), which crosses no serialization boundary. */
const paths = (M: new () => Model, m: Model): Array<[string, () => Model]> => [
  ['json', () => new M().init(JSON.parse(JSON.stringify(m)))],
  ['oosh', () => new OoshUnit().parse(new OoshUnit().render(m), new M())],
];

beforeAll(async () => {
  for (const name of ['IorModel', 'InternetProfile', 'TaggedProfileModel', 'SecureTransport', 'LinkModel', 'DefaultFolder', 'NodeJSFolder', 'RepositoryIdModel', 'Namespace', 'Version']) await live(name);
});

describe('I6.5 — AC12 polymorphic reference ends (a64bf146), resolved at GENERATION time (75c82049)', () => {
  // R3-END (oopTester, oopPO window 2026-10-08): REWRITTEN POSITIVELY — was the by-value-era '…each a CONCRETE catalog class or a refusal naming its end' (retired by s2). Re-asserts ALL 14 ends.
  it('every reference end is resolved by the catalog: 14 ends in 8 models, each a CATALOG CLASS — concrete, or abstract ONLY where the class TAG names the exact subclass at read time (R3 s2, Tron ruling C); no refusal remains', () => {
    const ends = catalog.referenceEnds();
    const concrete = new Set(catalog.concreteClasses().map((c) => c.name));
    const known = new Set(catalog.classes().map((c) => c.name));
    const all = [...ends].flatMap(([m, e]) => Object.entries(e).map(([end, to]) => ({ m, end, to })));
    expect(ends.size).toBe(8);
    expect(all).toHaveLength(14);
    for (const { m, end, to } of all) expect(known.has(to), `${m}.${end} → ${to}: a catalog class, never a refusal string`).toBe(true);
    // EXACT list, fail-closed: a new abstract end turns this RED until it is reviewed (an allowance by equality, never by pattern)
    expect(all.filter((x) => !concrete.has(x.to)).map((x) => `${x.m}.${x.end} → ${x.to}`)).toEqual(['TaggedProfileModel.components → TaggedComponent']);
    expect(ends.get('IorModel')?.['profiles']).toBe('InternetProfile');
    expect(ends.get('LinkModel')?.['folder']).toBe('DefaultFolder');
    expect(ends.get('TaggedProfileModel')?.['components']).toBe('TaggedComponent');
  });

  it('abstract target with EXACTLY ONE concrete subclass → that subclass: IorModel.profiles comes back as InternetProfile on both paths', async () => {
    const Ior = await model('IorModel');
    const InternetProfile = await component('InternetProfile');
    const m = new Ior();
    fields(m)['profiles'] = [new InternetProfile().init()];
    for (const [path, roundTrip] of paths(Ior, m)) {
      const back = fields(roundTrip())['profiles'];
      expect(Array.isArray(back) && back[0] instanceof InternetProfile, path).toBe(true);
    }
  });

  // R3-END (oopTester, oopPO window 2026-10-08): REWRITTEN POSITIVELY — was the by-value-era '…init REFUSES BY NAME on both paths' (retired by s2: tagged parts come back as their exact class).
  it('abstract target with SEVERAL concrete subclasses → the stored class TAG brings back the EXACT subclass on both paths, never a sibling (R3 s2, Tron ruling C); unset/empty passes', async () => {
    const TaggedProfile = await model('TaggedProfileModel');
    const SecureTransport = await component('SecureTransport');
    const Unknown = await component('UnknownTaggedComponent');
    const set = new TaggedProfile();
    fields(set)['components'] = [new SecureTransport().init()];
    for (const [path, roundTrip] of paths(TaggedProfile, set)) {
      const back = fields(roundTrip())['components'];
      expect(Array.isArray(back) && back[0] instanceof SecureTransport, `${path}: the exact subclass`).toBe(true);
      expect(Array.isArray(back) && back[0] instanceof Unknown, `${path}: never the sibling subclass`).toBe(false);
    }
    for (const [path, roundTrip] of paths(TaggedProfile, new TaggedProfile())) expect(roundTrip, `${path} (empty)`).not.toThrow();
  });

  // R4-END (oopTester, oopPO window 2026-10-08, ruling A): REWRITTEN POSITIVELY — was the by-value-era INVERTED CANARY '…a stored NodeJSFolder comes back as the DECLARED DefaultFolder' (retired by R4: a unit end is stored BY REFERENCE).
  it('a stored NodeJSFolder on the DefaultFolder-declared end reads back as a TYPED Ior, and await resolve() is the EXACT class NodeJSFolder on both paths — the declared-class decay is gone (R4, ruling A)', async () => {
    const { root, index } = openStore(); // F1 fixture: ONE scratch store for this test only — the referenced unit lives THERE
    expect(root, 'the store is THIS component\'s scratch, never the live EAMD.ucp/Scenario').toMatch(/\/M1Catalog\/latest\/test\/gen\//);
    const Link = await model('LinkModel');
    const DefaultFolder = await component('DefaultFolder');
    const NodeJSFolder = await component('NodeJSFolder');
    const IorClass = await component('Ior');
    const folder = new NodeJSFolder().init({ name: 'r4-end-folder' }) as unknown as Parameters<ScenarioIndex['put']>[0];
    await index.put(folder); // by reference: the link stores the folder's IOR, the folder itself is a unit IN the store
    const m = new Link();
    fields(m)['folder'] = folder;
    for (const [path, roundTrip] of paths(Link, m)) {
      const end = fields(roundTrip())['folder'] as { isTyped?: boolean; resolve?: () => Promise<object> };
      expect(end instanceof IorClass, `${path}: a unit end reads back as an Ior, never a by-value object`).toBe(true);
      expect(end.isTyped, `${path}: the Ior is TYPED`).toBe(true);
      const back = await end.resolve?.();
      expect(back?.constructor, `${path}: resolve() is the EXACT class NodeJSFolder`).toBe(NodeJSFolder);
      expect(back?.constructor, `${path}: never the declared DefaultFolder`).not.toBe(DefaultFolder);
    }
  });

  // R3-END (oopTester, oopPO window 2026-10-08): REWRITTEN POSITIVELY — was the by-value-era '…a stored Version comes back as the declared Namespace' (retired by s2: the class tag names Version). Now on BOTH paths.
  it('a stored Version on the Namespace-declared end comes back as VERSION, its exact class, on both paths — the Namespace decay is gone (R3 s2, Tron ruling C)', async () => {
    const RepositoryId = await model('RepositoryIdModel');
    const Version = await component('Version');
    const m = new RepositoryId();
    fields(m)['namespace'] = new Version().init();
    for (const [path, roundTrip] of paths(RepositoryId, m)) {
      const back = fields(roundTrip())['namespace'];
      expect(back instanceof Version, `${path}: the exact class Version`).toBe(true);
    }
  });

  // R3-END (oopTester, oopPO ruling 2026-10-08 on F1 RP:117 = (a)): RETIRED as SUBSUMED — was the by-value-era 'a stored component that HOLDS units is refused BY NAME'.
  // Its premise (a unit stored BY VALUE) is UNREPRESENTABLE under by-reference storage (a unit end stores its own IOR STRING); its regression — a unit
  // stored by value again — is gated by ReferencesByIor arm (a) and its predicate seed ('the BY-REFERENCE predicate is failable: it rejects a by-value
  // write': a stored {model, initialized, heldUnits} is RED). Not rewritten.

  it('generation fails BY NAME when an abstract target has NO concrete subclass (seeded in hand, restored)', () => {
    const repositoryId = catalog.storedModel('RepositoryId');
    const was = repositoryId.isAbstract;
    try {
      repositoryId.isAbstract = true;
      expect(() => new M1Catalog().init().referenceEnds()).toThrow(/^M1Catalog\.referenceEnds: (IorModel\.typeId|ObjectKeyModel\.repositoryId) targets the abstract RepositoryId, which has NO concrete subclass/);
    } finally {
      repositoryId.isAbstract = was;
    }
    expect(() => new M1Catalog().init().referenceEnds()).not.toThrow();
  });

  it('a render of a class WITH reference ends that is not given the catalog REFUSES BY NAME (I6.5b) — it never silently omits the getter', () => {
    const ior = catalog.classNamed('IorModel');
    expect(() => new M2TypescriptClass().init().create(ior)).toThrow(/IorModel has reference ends \(typeId, profiles\) and was not given the catalog/);
    expect(new M2TypescriptClass().init().resolving(catalog).create(ior).toSource()).toContain('static get referenceEnds()');
    expect(() => new M2TypescriptClass().init().create(catalog.classNamed('Model'))).not.toThrow();
  });
});
