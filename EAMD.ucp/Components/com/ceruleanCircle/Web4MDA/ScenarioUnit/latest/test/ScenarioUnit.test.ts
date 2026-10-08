import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { ScenarioUnit } from '../src/ts/EAM/layer2/ScenarioUnit.js';
import { Link } from '../../../Link/latest/src/ts/EAM/layer2/Link.js';
import { Ior } from '../../../Ior/latest/src/ts/EAM/layer2/Ior.js';

const UUID = '276e4981-4415-4e31-af3f-c19217322725';
const IOR = 'ior:component://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute.latest';

/** A ScenarioUnit over the spec's example JSON (spec/scenario.md §2) — read back through ScenarioUnit.from (spec 14 I2). */
class ExampleUnit {
  constructor() {}
  init(): this {
    return this;
  }
  get json(): { ior: string; model: { uuid: string; name: string; links: string[]; copies: string[] }; ownerIor: string } {
    return {
      ior: IOR,
      model: { uuid: UUID, name: 'name', links: ['Scenario/type/x/name.scenario.json', 'ior:instance://prod.wo-da.de:1234/' + UUID], copies: ['ior:instance://other.host:1234/' + UUID] },
      ownerIor: 'ior:instance://prod.wo-da.de:1234/9f0c0a3e-1111-4222-8333-944455556666',
    };
  }
  get unit(): ScenarioUnit {
    return ScenarioUnit.from(this.json);
  }
}

describe('ScenarioUnit — one scenario.json (spec/scenario.md §2, spec 13 S3)', () => {
  it('has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(ScenarioUnit)).toEqual([]);
  });

  it('getters: ior, ownerIor, identity = model.uuid, links and copies are arrays', () => {
    const unit = new ExampleUnit().init().unit;
    expect(unit.ior).toBeInstanceOf(Ior); // spec 14 I2: typed in code, never a bare string
    expect(unit.ior?.toString()).toBe(IOR);
    expect(unit.ownerIor?.toString()).toMatch(/^ior:instance:\/\//);
    expect(unit.uuid).toBe(UUID);
    expect(Array.isArray(unit.links) && Array.isArray(unit.copies)).toBe(true);
    expect([unit.links.length, unit.copies.length]).toEqual([2, 1]);
    expect(unit.links.every((l) => l instanceof Link)).toBe(true); // a link is a relative path OR an Ior (oopPO ruling)
    expect([unit.links[0]?.ior, unit.links[1]?.ior?.toString()]).toEqual([undefined, 'ior:instance://prod.wo-da.de:1234/' + UUID]);
    expect(unit.copies.every((c) => c instanceof Ior)).toBe(true);
  });

  it('spec 14 I2 — the JSON is UNCHANGED: from(json).toJSON() equals the source JSON exactly, links and copies in their string form', () => {
    const example = new ExampleUnit().init();
    expect(JSON.stringify(example.unit.toJSON())).toBe(JSON.stringify(example.json));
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

  it('derived paths: indexPath = Scenario/Index/<pathOf(uuid)>, typePath = Scenario/type/<ns folders>/<Name>/<version>/<speakable>.scenario.json (R7b: the type IOR parts, scenario.md §1 amended 2026-10-08)', () => {
    const unit = new ExampleUnit().init().unit;
    expect(unit.indexPath).toBe(`EAMD.ucp/Scenario/Index/2/7/6/e/4/${UUID}.scenario.json`);
    expect(unit.typePath).toBe('EAMD.ucp/Scenario/type/com/ceruleanCircle/Web4MDA/MOF/M3/M3Attribute/latest/name.scenario.json');
  });

  it('R7b: typePath is derived from the TYPED ior only — an untyped ior refuses by name (no folder is guessed)', () => {
    const untyped = ScenarioUnit.from({ ior: `ior:instance://localhost:8080/${UUID}`, model: { uuid: UUID, name: 'x' }, ownerIor: '' });
    expect(() => untyped.typePath).toThrow(/has no TYPED ior/);
  });

  it('UcpComponent.scenario / initFromScenario are STUBS on every component (the abstract owner, proven on a concrete one)', () => {
    const next = 'implemented in the following spec iteration (spec/scenario.md)';
    const component = new Ior().init();
    expect(() => component.scenario).toThrow(`UcpComponent.scenario: ${next}`);
    expect(() => component.initFromScenario(new ExampleUnit().init().unit)).toThrow(`UcpComponent.initFromScenario: ${next}`);
  });
});

describe('ScenarioUnit.toJSON — never-drop for tagged components on a NON-own IOR (spec 14 rule 6, oopPO ruling on I3)', () => {
  const OWN = 'ior:instance://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.ScenarioUnit.latest/276e4981-0b8a-4c1e-9f3a-2d7c5b6e8a10';
  const OTHER = 'ior:component://test.wo-da.de:443/com.ceruleanCircle.Web4MDA.Ior.latest';
  const secured = (text: string): Ior => Ior.parse(text).withComponents([{ profile: 0, tag: 20, port: 443, tlsRequired: true }]);
  const refusal = (unit: ScenarioUnit): string => {
    try {
      JSON.stringify(unit);
      return 'serialized';
    } catch (e) {
      return `${(e as Error).name}: ${(e as Error).message}`;
    }
  };

  it('the unit\'s OWN ior with a SecureTransport serializes (iorComponents next to the ior string)', () => {
    const unit = new ScenarioUnit().init({ name: '', ior: secured(OWN), ownerIor: undefined, links: [], copies: [], model: {} });
    expect(refusal(unit)).toBe('serialized');
    expect(JSON.parse(JSON.stringify(unit)).iorComponents).toEqual([{ profile: 0, tag: 20, port: 443, tlsRequired: true }]);
  });

  it('a SecureTransport on ownerIor, on a copy, or on a remote link is REFUSED with a named error — never silently dropped', () => {
    const base = { name: '', ior: Ior.parse(OWN), ownerIor: undefined, links: [], copies: [], model: {} };
    const cases: Array<[string, ScenarioUnit]> = [
      ['ownerIor', new ScenarioUnit().init({ ...base, ownerIor: secured(OTHER) })],
      ['copy', new ScenarioUnit().init({ ...base, copies: [secured(OTHER)] })],
      ['remote link', new ScenarioUnit().init({ ...base, links: [new Link().init({ name: '', folder: undefined, ior: secured(OTHER) })] })],
    ];
    for (const [where, unit] of cases) {
      const message = refusal(unit);
      expect(message, where).toMatch(/^UnrepresentableIorError: ScenarioUnit\.toJSON: .*unrepresentable/);
      expect(message, where).toContain(OTHER);
    }
  });

  it('the same IORs WITHOUT tagged components serialize as before (the refusal is the hazard only)', () => {
    const unit = new ScenarioUnit().init({ name: '', ior: Ior.parse(OWN), ownerIor: Ior.parse(OTHER), links: [Link.parse(OTHER)], copies: [Ior.parse(OTHER)], model: {} });
    expect(refusal(unit)).toBe('serialized');
    expect(Object.keys(JSON.parse(JSON.stringify(unit)))).toEqual(['ior', 'model', 'ownerIor']);
  });
});
