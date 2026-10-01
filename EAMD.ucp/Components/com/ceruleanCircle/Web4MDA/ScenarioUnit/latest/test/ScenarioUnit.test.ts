import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { ScenarioUnit } from '../src/ts/EAM/layer2/ScenarioUnit.js';
import { ScenarioUnitModel } from '../src/ts/EAM/layer3/ScenarioUnitModel.js';
import { Ior } from '../../../Ior/latest/src/ts/EAM/layer2/Ior.js';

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
    expect(unit.ownerIor).toMatch(/^ior:instance:\/\//);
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

  it('UcpComponent.scenario / initFromScenario are STUBS on every component (the abstract owner, proven on a concrete one)', () => {
    const next = 'implemented in the following spec iteration (spec/scenario.md)';
    const component = new Ior().init();
    expect(() => component.scenario).toThrow(`UcpComponent.scenario: ${next}`);
    expect(() => component.initFromScenario(new ExampleUnit().init().unit)).toThrow(`UcpComponent.initFromScenario: ${next}`);
  });
});
