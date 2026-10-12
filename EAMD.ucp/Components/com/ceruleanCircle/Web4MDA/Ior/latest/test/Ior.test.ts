import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { Ior } from '../src/ts/EAM/layer2/Ior.js';
import { RepositoryId } from '../../RepositoryId/latest/src/ts/EAM/layer2/RepositoryId.js';
import { ObjectKey } from '../../ObjectKey/latest/src/ts/EAM/layer2/ObjectKey.js';
import { InternetProfile } from '../../InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { TaggedProfile } from '../src/ts/EAM/layer2/TaggedProfile.js';
import { TaggedComponent } from '../src/ts/EAM/layer2/TaggedComponent.js';
import { Namespace } from '../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { Version } from '../../../Version/latest/src/ts/EAM/layer2/Version.js';
import { ScenarioIndex } from '../../../ScenarioIndex/latest/src/ts/EAM/layer2/ScenarioIndex.js';
import { ScenarioIndexModel } from '../../../ScenarioIndex/latest/src/ts/EAM/layer3/ScenarioIndexModel.js';
import { Mof } from '../../../latest/src/ts/EAM/layer2/Mof.js';
import { Loaded } from '../../../latest/test/Loaded.js';
import { Scratch } from '../../../latest/test/Scratch.js';
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/** A class's QUALIFIED name as an IOR names it (ior.md rule 9): its MODEL namespace (DATA) + its name — never a hand-written root, never packageModel() (oopPO, P2b). */
const qn = (name: string): string => `${new M1Catalog().init().classNamed(name)?.namespace ?? '<unloaded>'}.${name}`;

const COMPONENT = 'ior:component://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute.latest';
const INSTANCE = 'ior:instance://prod.wo-da.de:1234/276e4981-4415-4e31-af3f-c19217322725';

/** An Ior built from its TYPED parts (spec 14 I1) — never from a string, so toString() is judged independently of parse(). */
class IorFixture {
  constructor() {}
  init(): this {
    return this;
  }
  component(host: string, port: number, namespace: string, name: string, version: string): Ior {
    const type = new RepositoryId().init({
      name: name,
      namespace: new Namespace().init({
        name: namespace,
      }),
      version: new Version().init({
        name: version,
      }),
    });
    return this.ior(host, port, type, '');
  }
  instance(host: string, port: number, uuid: string): Ior {
    return this.ior(host, port, undefined, uuid);
  }
  private ior(host: string, port: number, type: RepositoryId | undefined, uuid: string): Ior {
    const key = new ObjectKey().init({
      name: '',
      repositoryId: type,
      instanceUuid: uuid,
    });
    const profile = new InternetProfile().init({
      name: '',
      tag: 0,
      host: host,
      port: port,
      objectKey: key,
    });
    return new Ior().init({
      name: '',
      typeId: type,
      profiles: [profile],
    });
  }
}

describe('Ior — an IOR is a typed graph of CORBA-shaped units (spec/scenario.md §3, spec 13 S3, spec 14 I1)', () => {
  it('has the radical-OOP shape — Ior and every concrete typed part', () => {
    for (const ctor of [Ior, RepositoryId, ObjectKey, InternetProfile]) expect(new RadicalOopGate().init().check(ctor), ctor.name).toEqual([]);
    expect(new InternetProfile().init()).toBeInstanceOf(TaggedProfile);
  });

  it('SC4 — toString(): ior:component://<host>:<port>/<ns>.<Name>.<version> and ior:instance://<host>:<port>/<uuid>, rendered FROM THE PARTS', () => {
    const fixture = new IorFixture().init();
    const component = fixture.component('prod.wo-da.de', 1234, 'com.ceruleanCircle.Web4MDA.MOF.M3', 'M3Attribute', 'latest');
    expect(component.toString()).toBe(COMPONENT);
    const instance = fixture.instance('prod.wo-da.de', 1234, '276e4981-4415-4e31-af3f-c19217322725');
    expect(instance.toString()).toBe(INSTANCE);
    expect(`${instance}`).toBe(instance.toString()); // the JSON/string form IS toString()
  });

  it('SC4 is failable: a missing port or a missing version no longer has the grammar (seed -> RED)', () => {
    const grammar = /^ior:(component:\/\/[\w.-]+:\d+\/[\w.]+\.(latest|prod|[\w-]+)|instance:\/\/[\w.-]+:\d+\/[0-9a-f-]{36})$/;
    const fixture = new IorFixture().init();
    const good = fixture.component('h', 1, 'a.b', 'C', 'latest').toString();
    expect(good).toMatch(grammar);
    expect(good.replace(':1/', '/')).not.toMatch(grammar); // the seed: port dropped
    expect(fixture.instance('h', 1, 'not-a-uuid').toString()).not.toMatch(grammar);
  });

  it('component vs instance is WHAT THE OBJECT KEY KEYS (rule 2) — the type itself, or an instance uuid', () => {
    const fixture = new IorFixture().init();
    const component = fixture.component('h', 1, 'a.b', 'C', 'latest');
    const instance = fixture.instance('h', 1, '276e4981-4415-4e31-af3f-c19217322725');
    const keyOf = (ior: Ior): ObjectKey | undefined => (ior.profiles[0] as InternetProfile | undefined)?.objectKey;
    expect(keyOf(component)?.isInstance).toBe(false);
    expect(keyOf(component)?.repositoryId).toBe(component.typeId);
    expect(keyOf(instance)?.isInstance).toBe(true);
    expect(instance.typeId).toBeUndefined(); // 0..1 in I1: an instance IOR carries no type until I3
  });

  it('static parse(text) builds the typed parts and round-trips both SC4 forms both ways', () => {
    for (const text of [COMPONENT, INSTANCE]) {
      const ior = Ior.parse(text);
      expect(ior.toString(), text).toBe(text);
      expect(Ior.parse(ior.toString()).toString(), text).toBe(text);
      const profile = ior.profiles[0];
      expect(profile).toBeInstanceOf(InternetProfile);
      expect(profile).toBeInstanceOf(TaggedProfile);
      expect(ior.profiles).toHaveLength(1);
    }
    const type = Ior.parse(COMPONENT).typeId;
    expect(type?.namespace?.constructor).toBe(Namespace); // EXACT class: Version extends Namespace makes instanceof vacuous
    expect(type?.version?.constructor).toBe(Version);
    expect([type?.namespace?.namespace, type?.name, type?.version?.name]).toEqual(['com.ceruleanCircle.Web4MDA.MOF.M3', 'M3Attribute', 'latest']);
    expect(type?.namespace?.parent).toBeUndefined(); // built by name, never declared into a tree (rule 7)
  });

  it('static parse(text) rejects malformed text with a NAMED error, one defect each', () => {
    const cases: Array<[string, string]> = [
      ['ior:component://h/a.B.latest', 'missing port'],
      ['ior:component://h:1/B', 'missing version'],
      ['ior:component://:1/a.B.latest', 'empty host'],
      ['ior:corba://h:1/a.B.latest', 'unknown scheme'],
      ['ior:component://h:01234/a.B.latest', 'leading zeros'], // spec 14 I2 port rule: the canonical form is exact
      ['ior:component://h:65536/a.B.latest', 'port out of range 1-65535'],
      ['ior:instance://h:0/276e4981-4415-4e31-af3f-c19217322725', 'port is zero'],
    ];
    for (const [text, defect] of cases) {
      let caught: Error | undefined = undefined;
      try {
        Ior.parse(text);
      } catch (e) {
        caught = e as Error;
      }
      expect(caught?.name, text).toBe('IorParseError');
      expect(caught?.message, text).toContain(defect);
    }
  });

  it('the extension slot exists and is abstract: a TaggedComponent is never constructed directly', () => {
    expect(Object.getPrototypeOf(TaggedComponent.prototype)).not.toBe(Object.prototype);
    expect(typeof TaggedComponent).toBe('function');
  });
});

describe('Ior — spec 14 I3 (CORBA extensions: typed instances, multi-profile, tagged components)', () => {
  const TYPED = 'ior:instance://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.ScenarioUnit.latest/276e4981-0b8a-4c1e-9f3a-2d7c5b6e8a10';
  const LEGACY = 'ior:instance://prod.wo-da.de:1234/276e4981-0b8a-4c1e-9f3a-2d7c5b6e8a10';
  const MULTI = 'ior:component://prod.wo-da.de:1234,test.wo-da.de:443/com.ceruleanCircle.Web4MDA.Ior.latest';

  it('rule 4: a typed instance IOR carries its type (RepositoryId) AND its uuid, and round-trips byte-identical', () => {
    const ior = Ior.parse(TYPED);
    expect(ior.isTyped).toBe(true);
    expect(ior.typeId?.toString()).toBe('com.ceruleanCircle.Web4MDA.ScenarioUnit.latest');
    expect(ior.objectKey?.isInstance).toBe(true);
    expect(ior.objectKey?.toString()).toBe('276e4981-0b8a-4c1e-9f3a-2d7c5b6e8a10');
    expect(ior.toString()).toBe(TYPED);
  });

  it('rule 4 (amended): a LEGACY untyped instance string parses UNTYPED — no type invented — and round-trips byte-identical', () => {
    const ior = Ior.parse(LEGACY);
    expect(ior.isTyped).toBe(false);
    expect(ior.typeId).toBeUndefined();
    expect(ior.toString()).toBe(LEGACY);
  });

  it('rule 4: an IOR CONSTRUCTED with a type emits the typed instance form', () => {
    const typed = Ior.parse(TYPED);
    const built = new Ior().init({ name: '', typeId: typed.typeId, profiles: typed.profiles });
    expect(built.isTyped).toBe(true);
    expect(built.toString()).toBe(TYPED);
  });

  it('rule 5: several profiles = one object at several endpoints — the address list round-trips, one InternetProfile each, ONE shared key', () => {
    const ior = Ior.parse(MULTI);
    expect(ior.profiles).toHaveLength(2);
    expect(ior.profiles.every((p) => p instanceof InternetProfile)).toBe(true);
    expect(ior.profiles.map((p) => (p as InternetProfile).address)).toEqual(['prod.wo-da.de:1234', 'test.wo-da.de:443']);
    expect(ior.toString()).toBe(MULTI);
    expect(Ior.parse(COMPONENT).profiles).toHaveLength(1); // a single profile stays single and byte-identical
    expect(Ior.parse(COMPONENT).toString()).toBe(COMPONENT);
  });

  it('every port defect names ITSELF (oopTester I2 finding 2): zero, leading zeros, out of range, not decimal — a seed proves the specific guard', () => {
    const message = (text: string): string => {
      try {
        Ior.parse(text);
        return 'no error';
      } catch (e) {
        return `${(e as Error).name}: ${(e as Error).message}`;
      }
    };
    expect(message('ior:component://h:0/a.B.v')).toMatch(/^IorParseError: .*port is zero/);
    expect(message('ior:component://h:01234/a.B.v')).toMatch(/^IorParseError: .*port has leading zeros/);
    expect(message('ior:component://h:65536/a.B.v')).toMatch(/^IorParseError: .*port out of range 1-65535/);
    expect(message('ior:component://h:12a/a.B.v')).toMatch(/^IorParseError: .*port not decimal/);
    expect(message('ior:component://h:65535/a.B.v')).toBe('no error'); // the bound itself is legal
    expect(message('ior:component://h:1,h2:01/a.B.v')).toMatch(/port has leading zeros/); // every address of the list is checked
  });

  it('rule 6: tagged components serialize NEXT TO the IOR string — SecureTransport survives, an unknown tag is preserved, none = nothing emitted', () => {
    const ior = Ior.parse(TYPED);
    expect(ior.componentsJSON).toEqual([]); // no tagged components: nothing to emit (the unit JSON stays byte-identical)
    const json = [
      { profile: 0, tag: 20, port: 443, tlsRequired: true },
      { profile: 0, tag: 77, opaque: 'kept', n: 3 },
    ];
    ior.withComponents(json);
    const [secure, unknown] = ior.profiles[0]?.components ?? [];
    expect(secure?.constructor.name).toBe('SecureTransport');
    expect(unknown?.constructor.name).toBe('UnknownTaggedComponent');
    expect(unknown).toBeInstanceOf(TaggedComponent);
    expect(ior.componentsJSON).toEqual(json);
    expect(JSON.stringify(ior.componentsJSON)).toBe(JSON.stringify(json)); // byte-identical, key order included
    expect(ior.toString()).toBe(TYPED); // never INSIDE the IOR string
  });
});

/**
 * R4 — Ior.resolve() (spec/ior.md rule 9, IOR9), written RED-FIRST as it.fails in s0 (0c6a22b4) and FLIPPED in s2, when
 * resolve landed. The ONLY change s2 may make here is the call token in `resolve()` below
 * (`(ior as unknown as Resolvable).resolve()` -> `ior.resolve()`); the assertions stay byte-identical. The store is this
 * component's own `latest/test/gen` fixture — never the live `EAMD.ucp/Scenario/Index`.
 */
const resolve = (ior: Ior): Promise<unknown> => ior.resolve();

describe('R4 s0 — Ior.resolve(): the ONE way back from a reference to a unit (IOR9; RED-first, s2 flips)', () => {
  let loaded: Loaded;
  let index: ScenarioIndex;
  beforeAll(async () => {
    loaded = await new Loaded().init();
    index = new ScenarioIndex().init(
      new ScenarioIndexModel().init({
        name: new Scratch().at(import.meta.url).fixture('resolve-store'),
        storeOutput: new M1Catalog().init().storeOutputTail(), // F2: injected from its ONE owner (M1Layout.storeOutputFolder via the catalog), never a literal
        profile: new InternetProfile().init({ name: '', tag: 0, host: 'r4.example', port: 4713, objectKey: undefined }),
      }),
    );
    Mof.open(index);
  });
  afterAll(() => Mof.close());

  it('the fixture ran: the store is OPEN, rooted in THIS component\'s latest/test/gen, and NodeJSFolder is loaded — so every RED below is resolve, not a crashed setup', () => {
    expect(Mof.store).toBe(index);
    expect(index.name).toMatch(/\/Ior\/latest\/test\/gen\//);
    expect(typeof loaded.ctor('NodeJSFolder')).toBe('function');
  });

  it('an INSTANCE IOR resolves to the stored unit as an instance of the EXACT class the IOR names (NodeJSFolder, never the declared DefaultFolder)', async () => {
    const NodeJSFolder = loaded.ctor('NodeJSFolder') as new () => { init(json: object): { uuid: string; name: string; ownIor: Ior } };
    const unit = new NodeJSFolder().init({ name: 'r4-resolve' });
    await index.put(unit as never);
    const back = (await resolve(unit.ownIor)) as { uuid: string; name: string; constructor: unknown };
    expect(back.constructor).toBe(unit.constructor);
    expect([back.uuid, back.name]).toEqual([unit.uuid, unit.name]);
  });

  it('P2b proof: a COMPONENT IOR under a seeded WRONG package root (the old bare root) is RED by name — the qualified name comes from the model namespace', async () => {
    expect(qn('NodeJSFolder')).not.toBe('Web4MDA.NodeJSFolder');
    await expect(resolve(Ior.parse('ior:component://r4.example:4713/Web4MDA.NodeJSFolder.latest/'))).rejects.toThrow("Ior.resolve: 'Web4MDA.NodeJSFolder' is not a loaded class");
  });

  it('a COMPONENT IOR resolves to the loaded class itself', async () => {
    const back = await resolve(Ior.parse(`ior:component://r4.example:4713/${qn('NodeJSFolder')}.latest/`));
    expect(back).toBe(loaded.ctor('NodeJSFolder'));
  });

  it('an UNKNOWN <ns>.<Name> throws a NAMED error — never a guess, never a fallback to a declared class', async () => {
    await expect(resolve(Ior.parse('ior:instance://r4.example:4713/Web4MDA.NoSuchClass.latest/00000000-0000-4000-8000-0000000000c1'))).rejects.toThrow(/Ior\.resolve: .*Web4MDA\.NoSuchClass/);
  });

  it('an ABSENT uuid throws a NAMED error (through ScenarioIndex.get) — never undefined', async () => {
    await expect(resolve(Ior.parse(`ior:instance://r4.example:4713/${qn('NodeJSFolder')}.latest/00000000-0000-4000-8000-0000000000c2`))).rejects.toThrow(/00000000-0000-4000-8000-0000000000c2/);
  });

  it('an UNTYPED legacy instance IOR (rule 4) throws a NAMED error — its class cannot be known, so none is invented', async () => {
    await expect(resolve(Ior.parse('ior:instance://r4.example:4713/00000000-0000-4000-8000-0000000000c3'))).rejects.toThrow(/Ior\.resolve: .*untyped/i);
  });

  it('NO store with get() open throws a NAMED error (oopPO ruling 8972bfa5, R6 finding 12) — a typed IOR of a LOADED class is never read from nowhere', async () => {
    const ior = Ior.parse(`ior:instance://r4.example:4713/${qn('NodeJSFolder')}.latest/00000000-0000-4000-8000-0000000000c4`); // typed + loaded: every earlier refusal passes, so ONLY the store check can refuse
    Mof.close();
    try {
      expect(Mof.store).toBeUndefined(); // the precondition is real, not assumed
      await expect(resolve(ior)).rejects.toThrow(/^Ior\.resolve: no store with get\(\) is open \(ior\.md rule 9\)/);
    } finally {
      Mof.open(index); // the describe's store is back for every arm after this one
    }
    expect(Mof.store).toBe(index);
  });
});
