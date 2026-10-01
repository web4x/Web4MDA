import { describe, expect, it } from 'vitest';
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
    const grammar = /^ior:(component:\/\/[\w.-]+:\d+\/[\w.]+\.(latest|prod|[\w-]+)|instance:\/\/[\w.-]+:\d+\/[0-9a-f-]{36})$/;
    const good = new IorFixture().init({ scheme: 'component', host: 'h', port: 1, namespace: 'a.b', name: 'C', version: 'latest' }).ior.toString();
    expect(good).toMatch(grammar);
    expect(good.replace(':1/', '/')).not.toMatch(grammar); // the seed: port dropped
    expect(new IorFixture().init({ scheme: 'instance', host: 'h', port: 1, uuid: 'not-a-uuid' }).ior.toString()).not.toMatch(grammar);
  });

  it('static parse(text) is a stub that fails through SpecIteration', () => {
    expect(() => Ior.parse('ior:instance://h:1/x')).toThrow('Ior.parse: implemented in the following spec iteration (spec/scenario.md)');
  });
});
