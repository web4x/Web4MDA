// test-subject: M2AbstractImport — the UcpComponent INCORPORATING a stored ImportModel (plan 2026-10-11-namespace-root-and-component-typed-iors.md ruling 4, P3)
import { describe, expect, it } from 'vitest';
import { Mof } from '../../../../../latest/src/ts/EAM/layer2/Mof.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { M2AbstractImport } from '../src/ts/EAM/layer2/M2AbstractImport.js';

describe('M2AbstractImport — incorporates ImportModel (P3, ruling 4)', () => {
  it('its OWN static mark names ImportModel and EQUALS its own binding UcpComponent<ImportModel>', () => {
    expect(Object.getOwnPropertyDescriptor(M2AbstractImport, 'incorporates')?.get?.call(M2AbstractImport)).toBe(ImportModel);
    expect(Mof.of(M2AbstractImport).modelClass).toBe(ImportModel);
  });

  it('Mof.incorporating(ImportModel) answers THIS component — the map that types a stored ImportModel unit (P4)', () => {
    expect(Mof.incorporating(ImportModel)).toBe(M2AbstractImport);
  });

  it('initialised from a stored ImportModel\'s JSON it carries that model, typed and JSON-equal — the shape P4 resolve rehydrates', () => {
    const uuid = crypto.randomUUID();
    const stored = JSON.parse(JSON.stringify({ uuid: uuid, name: 'seedName' })); // as the store reads a unit back: parsed JSON (ScenarioIndex.get)
    const component = new M2AbstractImport().init(stored);
    expect(component.unit).toBeInstanceOf(ImportModel); // the PUBLIC model accessor is .unit (UcpUnit.model is protected)
    expect(component.uuid).toBe(uuid);
    expect(Reflect.get(component.unit, 'name')).toBe('seedName');
  });
});
