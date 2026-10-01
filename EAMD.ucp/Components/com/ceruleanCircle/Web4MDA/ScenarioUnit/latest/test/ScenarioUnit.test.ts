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

  it('derived paths: indexPath = Scenario/Index/<pathOf(uuid)>, typePath = Scenario/type/<ns>.<Name>.<version>/<speakable>.scenario.json', () => {
    const unit = new ExampleUnit().init().unit;
    expect(unit.indexPath).toBe(`EAMD.ucp/Scenario/Index/2/7/6/e/4/${UUID}.scenario.json`);
    expect(unit.typePath).toBe('EAMD.ucp/Scenario/type/com.ceruleanCircle.Web4MDA.MOF.M3.M3Attribute.latest/name.scenario.json');
  });

  it('UcpComponent.scenario / initFromScenario are STUBS on every component (the abstract owner, proven on a concrete one)', () => {
    const next = 'implemented in the following spec iteration (spec/scenario.md)';
    const component = new Ior().init();
    expect(() => component.scenario).toThrow(`UcpComponent.scenario: ${next}`);
    expect(() => component.initFromScenario(new ExampleUnit().init().unit)).toThrow(`UcpComponent.initFromScenario: ${next}`);
  });
});
