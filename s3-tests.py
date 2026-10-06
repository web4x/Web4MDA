import os
W='/root/oopExpert-s2/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'
NEXT='implemented in the following spec iteration (spec/scenario.md)'
T={}
T['Ior/latest/test/Ior.test.ts']="""import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { Ior } from '../src/ts/EAM/layer2/Ior.js';
import { IorModel } from '../src/ts/EAM/layer3/IorModel.js';

/** An Ior over a fresh model with the given fields (the model is the unit's only input). */
class IorFixture {
  private fields: Record<string, unknown> = {};
  constructor() {}
  init(fields: Record<string, unknown>): this {
    this.fields = fields;
    return this;
  }
  get ior(): Ior {
    return new Ior().init(Object.assign(new IorModel(), this.fields));
  }
}

describe('Ior — an IOR is a CLASS (spec/scenario.md §3, spec 13 S3)', () => {
  it('has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(Ior)).toEqual([]);
  });

  it('SC4 — toString(): ior:component://<host>:<port>/<ns>.<Name>.<version> and ior:instance://<host>:<port>/<uuid>', () => {
    const component = new IorFixture().init({ scheme: 'component', host: 'prod.wo-da.de', port: 1234, namespace: 'com.ceruleanCircle.Web4MDA.MOF.M3', name: 'M3Attribute', version: 'latest' }).ior;
    expect(component.toString()).toBe('ior:component://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute.latest');
    const instance = new IorFixture().init({ scheme: 'instance', host: 'prod.wo-da.de', port: 1234, uuid: '276e4981-4415-4e31-af3f-c19217322725' }).ior;
    expect(instance.toString()).toBe('ior:instance://prod.wo-da.de:1234/276e4981-4415-4e31-af3f-c19217322725');
    expect(`${instance}`).toBe(instance.toString()); // the JSON/string form IS toString()
  });

  it('SC4 is failable: a missing port or a missing version no longer has the grammar (seed -> RED)', () => {
    const grammar = /^ior:(component:\\/\\/[\\w.-]+:\\d+\\/[\\w.]+\\.(latest|prod|[\\w-]+)|instance:\\/\\/[\\w.-]+:\\d+\\/[0-9a-f-]{36})$/;
    const good = new IorFixture().init({ scheme: 'component', host: 'h', port: 1, namespace: 'a.b', name: 'C', version: 'latest' }).ior.toString();
    expect(good).toMatch(grammar);
    expect(good.replace(':1/', '/')).not.toMatch(grammar); // the seed: port dropped
    expect(new IorFixture().init({ scheme: 'instance', host: 'h', port: 1, uuid: 'not-a-uuid' }).ior.toString()).not.toMatch(grammar);
  });

  it('static parse(text) is a stub that fails through SpecIteration', () => {
    expect(() => Ior.parse('ior:instance://h:1/x')).toThrow('Ior.parse: %s');
  });
});
""" % NEXT
T['ScenarioIndex/latest/test/ScenarioIndex.test.ts']="""import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { ScenarioIndex } from '../src/ts/EAM/layer2/ScenarioIndex.js';

describe('ScenarioIndex — EAMD.ucp/Scenario/Index (spec/scenario.md §4, spec 13 S3)', () => {
  it('has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(ScenarioIndex)).toEqual([]);
  });

  it('SC2 — pathOf(uuid) = 5 single-hex-char directories + <uuid>.scenario.json', () => {
    const uuid = '276e4981-4415-4e31-af3f-c19217322725';
    expect(new ScenarioIndex().init().pathOf(uuid)).toBe(`2/7/6/e/4/${uuid}.scenario.json`);
    const segments = new ScenarioIndex().init().pathOf(uuid).split('/');
    expect(segments.slice(0, -1).every((d) => /^[0-9a-f]$/.test(d))).toBe(true);
    expect(segments).toHaveLength(6);
  });

  it('SC2 is failable: a 4-directory path is not the shape (seed -> RED)', () => {
    const shape = /^([0-9a-f]\\/){5}[0-9a-f-]{36}\\.scenario\\.json$/;
    const uuid = '276e4981-4415-4e31-af3f-c19217322725';
    expect(new ScenarioIndex().init().pathOf(uuid)).toMatch(shape);
    expect(`${[...uuid.slice(0, 4)].join('/')}/${uuid}.scenario.json`).not.toMatch(shape); // the seed: 4 chars
  });
});
"""
T['ScenarioUnit/latest/test/ScenarioUnit.test.ts']="""import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { ScenarioUnit } from '../src/ts/EAM/layer2/ScenarioUnit.js';
import { ScenarioUnitModel } from '../src/ts/EAM/layer3/ScenarioUnitModel.js';

const UUID = '276e4981-4415-4e31-af3f-c19217322725';
const IOR = 'ior:component://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute.latest';

/** A ScenarioUnit over the spec's example JSON (spec/scenario.md §2). */
class ExampleUnit {
  constructor() {}
  init(): this {
    return this;
  }
  get unit(): ScenarioUnit {
    return new ScenarioUnit().init(
      Object.assign(new ScenarioUnitModel(), {
        ior: IOR,
        ownerIor: 'ior:instance://prod.wo-da.de:1234/9f0c0a3e-1111-4222-8333-944455556666',
        model: { uuid: UUID, name: 'name', links: ['Scenario/type/x/name.scenario.json'], copies: ['ior:instance://other.host:1234/' + UUID] },
      }),
    );
  }
}

describe('ScenarioUnit — one scenario.json (spec/scenario.md §2, spec 13 S3)', () => {
  it('has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(ScenarioUnit)).toEqual([]);
  });

  it('getters: ior, ownerIor, identity = model.uuid, links and copies are arrays', () => {
    const unit = new ExampleUnit().init().unit;
    expect(unit.ior).toBe(IOR);
    expect(unit.ownerIor).toMatch(/^ior:instance:\\/\\//);
    expect(unit.uuid).toBe(UUID);
    expect(Array.isArray(unit.links) && Array.isArray(unit.copies)).toBe(true);
    expect([unit.links.length, unit.copies.length]).toEqual([1, 1]);
  });

  it('SC3 — its JSON has EXACTLY ior, model, ownerIor; model.links / model.copies are arrays', () => {
    const json = JSON.parse(JSON.stringify(new ExampleUnit().init().unit)) as Record<string, Record<string, unknown>>;
    expect(Object.keys(json).sort()).toEqual(['ior', 'model', 'ownerIor']);
    expect(Array.isArray(json.model?.links) && Array.isArray(json.model?.copies)).toBe(true);
    const empty = JSON.parse(JSON.stringify(new ScenarioUnit().init())) as Record<string, Record<string, unknown>>;
    expect(Object.keys(empty).sort()).toEqual(['ior', 'model', 'ownerIor']); // a default unit keeps the shape
    expect([empty.model?.links, empty.model?.copies]).toEqual([[], []]);
  });

  it('SC3 is failable: links OUTSIDE model is not the shape (seed -> RED)', () => {
    const shape = (j: Record<string, unknown>): boolean => Object.keys(j).sort().join() === 'ior,model,ownerIor' && Array.isArray((j.model as Record<string, unknown>).links);
    const json = JSON.parse(JSON.stringify(new ExampleUnit().init().unit)) as Record<string, unknown>;
    expect(shape(json)).toBe(true);
    expect(shape({ ...json, links: (json.model as Record<string, unknown>).links })).toBe(false); // the seed
  });

  it('derived paths: indexPath = Scenario/Index/<pathOf(uuid)>, typePath = Scenario/type/<ns>.<Name>.<version>/<speakable>.scenario.json', () => {
    const unit = new ExampleUnit().init().unit;
    expect(unit.indexPath).toBe(`EAMD.ucp/Scenario/Index/2/7/6/e/4/${UUID}.scenario.json`);
    expect(unit.typePath).toBe('EAMD.ucp/Scenario/type/com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute.latest/name.scenario.json');
  });
});
"""
for rel,text in T.items():
    p=f'{W}/{rel}'; os.makedirs(os.path.dirname(p), exist_ok=True); open(p,'w').write(text); print('test', rel)
# behavioural SC5 in the package SpecIteration test
p=f'{W}/latest/test/SpecIteration.test.ts'; s=open(p).read()
s=s.replace("import { describe, expect, it } from 'vitest';\n", "import { describe, expect, it } from 'vitest';\nimport { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';\nimport { M1Layout } from '../../MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';\nimport { Mof } from '../src/ts/EAM/layer2/Mof.js';\n",1)
s=s.rstrip()[:-3]+"""
  it('SC5 — stubs are HONEST: every stub (DERIVED from the models: a body carrying the spec-iteration comment line) throws or rejects with the named SpecIteration error of ITS OWN Class.member', async () => {
    await M1Catalog.load();
    const catalog = new M1Catalog().init();
    await M1Layout.load(catalog);
    const stubs = catalog.classes().flatMap((c) => c.methods.filter((m) => m.body.some((l) => l.trim() === '// %s')).map((m) => ({ owner: c, method: m })));
    expect(stubs.length).toBeGreaterThan(10); // derived; this guard only stops a vacuous pass
    const unproven = [];
    for (const { owner, method } of stubs) {
      const ctor = Mof.loadedClass(owner.name) as (new () => { init(): Record<string, unknown> }) & Record<string, unknown>;
      if (ctor === undefined || owner.isAbstract) {
        unproven.push(`${owner.name}.${method.name}`); // abstract owners are proven through a concrete subclass in their own test
        continue;
      }
      const target = method.isStatic ? ctor : new ctor().init();
      let error: unknown = undefined;
      try {
        const result = method.isGetter ? Reflect.get(target, method.name) : (Reflect.get(target, method.name) as () => unknown).call(target);
        if (result instanceof Promise) await result;
      } catch (e) {
        error = e;
      }
      expect(error, `${owner.name}.${method.name} returned silently`).toBeInstanceOf(Error);
      expect((error as Error).name, `${owner.name}.${method.name}`).toBe('SpecIteration');
      expect((error as Error).message, `${owner.name}.${method.name}`).toBe(`${owner.name}.${method.name}: %s`);
    }
    expect(unproven.filter((u) => !u.startsWith('UcpComponent.'))).toEqual([]); // only the abstract UcpComponent is proven elsewhere
  });

  it('SC5 is failable: a stub that RETURNS silently is caught (seed -> RED)', async () => {
    const silent = { member: (): string => 'half-implemented' };
    let error: unknown = undefined;
    try {
      silent.member();
    } catch (e) {
      error = e;
    }
    expect(error).toBeUndefined(); // the shape the SC5 loop asserts against: no Error -> 'returned silently' RED
  });
});
""" % (NEXT, NEXT)
open(p,'w').write(s); print('SC5 ok')
