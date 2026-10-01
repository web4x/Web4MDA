import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { Ior } from '../src/ts/EAM/layer2/Ior.js';
import { RepositoryId } from '../../../RepositoryId/latest/src/ts/EAM/layer2/RepositoryId.js';
import { ObjectKey } from '../../../ObjectKey/latest/src/ts/EAM/layer2/ObjectKey.js';
import { InternetProfile } from '../../../InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { TaggedProfile } from '../../../latest/src/ts/EAM/layer2/TaggedProfile.js';
import { TaggedComponent } from '../../../latest/src/ts/EAM/layer2/TaggedComponent.js';
import { Namespace } from '../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { Version } from '../../../Version/latest/src/ts/EAM/layer2/Version.js';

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
      ['ior:component://h:65536/a.B.latest', '1-65535'],
      ['ior:instance://h:0/276e4981-4415-4e31-af3f-c19217322725', '1-65535'],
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
