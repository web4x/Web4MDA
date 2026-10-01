import { describe, expect, it } from 'vitest';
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
    const shape = /^([0-9a-f]\/){5}[0-9a-f-]{36}\.scenario\.json$/;
    const uuid = '276e4981-4415-4e31-af3f-c19217322725';
    expect(new ScenarioIndex().init().pathOf(uuid)).toMatch(shape);
    expect(`${[...uuid.slice(0, 4)].join('/')}/${uuid}.scenario.json`).not.toMatch(shape); // the seed: 4 chars
  });
});
