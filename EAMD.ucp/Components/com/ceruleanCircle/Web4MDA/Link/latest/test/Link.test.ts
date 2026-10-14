import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { Link } from '../src/ts/EAM/layer2/Link.js';
import { Ior } from '../../../Ior/latest/src/ts/EAM/layer2/Ior.js';

/** Link's own unit tests (oopTester spec 14 I2 finding 3): a link is a REMOTE Ior or a LOCAL folder end + file name. */
describe('Link', () => {
  const REMOTE = 'ior:instance://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.ScenarioUnit.latest/276e4981-0b8a-4c1e-9f3a-2d7c5b6e8a10';
  const LOCAL = 'Scenario/type/com.ceruleanCircle.Web4MDA.ScenarioUnit.latest/first-unit.scenario.json';

  it('has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(Link)).toEqual([]);
  });

  it('REMOTE: an ior: string becomes a Link holding a typed Ior (no folder), and round-trips byte-identical', () => {
    const link = Link.parse(REMOTE);
    expect(link.ior).toBeInstanceOf(Ior);
    expect(link.folder).toBeNull(); // plan 2026-10-14 R3 rule 5 (Tron-approved): an absent 0..1 end is null
    expect(link.toString()).toBe(REMOTE);
  });

  it('LOCAL: a relative path becomes a folder chain (in memory, by name) + the file name; the path is DERIVED, never stored', () => {
    const link = Link.parse(LOCAL);
    expect(link.ior).toBeNull(); // plan 2026-10-14 R3 rule 5 (Tron-approved): an absent 0..1 end is null
    expect(link.name).toBe('first-unit.scenario.json');
    expect(link.folder?.name).toBe('com.ceruleanCircle.Web4MDA.ScenarioUnit.latest');
    expect(link.relativePath).toBe(LOCAL);
    expect(link.toString()).toBe(LOCAL);
    expect(Object.values(Reflect.get(link, 'model') as object).some((v) => v === LOCAL)).toBe(false); // the path is not a stored string (model is protected: read reflectively)
  });

  it('LOCAL without a folder: a bare file name is its own relative path', () => {
    const link = Link.parse('alone.scenario.json');
    expect(link.folder).toBeNull(); // plan 2026-10-14 R3 rule 5 (Tron-approved): an absent 0..1 end is null
    expect(link.toString()).toBe('alone.scenario.json');
  });
});
