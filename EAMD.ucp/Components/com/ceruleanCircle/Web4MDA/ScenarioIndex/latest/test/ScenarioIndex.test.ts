import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { ScenarioIndex } from '../src/ts/EAM/layer2/ScenarioIndex.js';
import { ScenarioIndexModel } from '../src/ts/EAM/layer3/ScenarioIndexModel.js';
import { InternetProfile } from '../../../Ior/InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { Mof } from '../../../latest/src/ts/EAM/layer2/Mof.js';
import { Loaded } from '../../../latest/test/Loaded.js';
import { Scratch } from '../../../latest/test/Scratch.js';
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';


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

/**
 * R4 s0 (plan 2026-10-06-references-by-ior R4; spec/scenario.md "RELEASED 2026-10-07 — put / get / has"): the store
 * round-trip, written RED-FIRST as it.fails in s0 (0c6a22b4) and FLIPPED in s1, when put/get/has got their bodies. The store lives ONLY in this
 * component's own `latest/test/gen` (a fixed, wiped fixture — never the live `EAMD.ucp/Scenario/Index`). The subject is a
 * NodeJSFolder, a STRICT subclass of DefaultFolder: reading back the declared class would pass trivially and prove nothing.
 */
describe('R4 — ScenarioIndex put / get / has (RED-first in s0, FLIPPED in s1)', () => {
  let loaded: Loaded;
  let root = '';
  let index: ScenarioIndex;
  beforeAll(async () => {
    loaded = await new Loaded().init();
    root = new Scratch().at(import.meta.url).fixture('store');
    index = new ScenarioIndex().init(
      new ScenarioIndexModel().init({
        name: root,
        storeOutput: new M1Catalog().init().storeOutputTail(), owners: new M1Catalog().init().ownersByUuid(), // F2: injected from its ONE owner (M1Layout.storeOutputFolder via the catalog), never a literal
        profile: new InternetProfile().init({ name: '', tag: 0, host: 'r4.example', port: 4713, objectKey: undefined }),
      }),
    );
    Mof.open(index);
  });
  afterAll(() => Mof.close());

  const subject = (): { uuid: string; name: string; constructor: unknown } => {
    const NodeJSFolder = loaded.ctor('NodeJSFolder') as new () => { init(json: object): { uuid: string; name: string; constructor: unknown } };
    return new NodeJSFolder().init({ name: 'r4-subject' });
  };

  it('the store is under THIS component\'s latest/test/gen — never the live EAMD.ucp/Scenario/Index (the gate guards its own scratch)', () => {
    expect(root).toMatch(/\/ScenarioIndex\/latest\/test\/gen\//);
    expect(root).not.toMatch(/EAMD\.ucp\/Scenario\/Index/);
  });

  it('put(unit) → has(uuid) is true → get(uuid) answers an instance of the EXACT class, same uuid and name', async () => {
    const unit = subject();
    expect(await index.has(unit.uuid)).toBe(false); // absent before the put
    await index.put(unit as never);
    expect(await index.has(unit.uuid)).toBe(true);
    const back = (await index.get(unit.uuid)) as unknown as { uuid: string; name: string; constructor: unknown };
    expect(back.constructor).toBe(unit.constructor); // EXACT class — never the declared DefaultFolder, never a guess
    expect([back.uuid, back.name]).toEqual([unit.uuid, unit.name]);
  });

  it('put writes the scenario JSON at pathOf(uuid) under the store folder (5 shards + <uuid>.scenario.json)', async () => {
    const unit = subject();
    await index.put(unit as never);
    const fs = await import('node:fs');
    expect(fs.existsSync(`${root}/${index.pathOf(unit.uuid)}`)).toBe(true);
  });

  it('get(absent uuid) REJECTS with a NAMED error — never undefined, never a guessed class', async () => {
    await expect(index.get('00000000-0000-4000-8000-0000000000ab')).rejects.toThrow(/ScenarioIndex\.get: .*00000000-0000-4000-8000-0000000000ab/);
  });
});
