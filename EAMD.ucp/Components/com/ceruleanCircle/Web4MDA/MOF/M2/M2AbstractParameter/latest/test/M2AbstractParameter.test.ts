// test-subject: M2AbstractParameter — the UcpComponent INCORPORATING a stored ParameterModel (plan 2026-10-11-namespace-root-and-component-typed-iors.md ruling 4, P3)
import { describe, expect, it } from 'vitest';
import { Mof } from '../../../../../latest/src/ts/EAM/layer2/Mof.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { M2AbstractParameter } from '../src/ts/EAM/layer2/M2AbstractParameter.js';

describe('M2AbstractParameter — incorporates ParameterModel (P3, ruling 4)', () => {
  it('its OWN static mark names ParameterModel and EQUALS its own binding UcpComponent<ParameterModel>', () => {
    expect(Object.getOwnPropertyDescriptor(M2AbstractParameter, 'incorporates')?.get?.call(M2AbstractParameter)).toBe(ParameterModel);
    expect(Mof.of(M2AbstractParameter).modelClass).toBe(ParameterModel);
  });

  it('Mof.incorporating(ParameterModel) answers THIS component — the map that types a stored ParameterModel unit (P4)', () => {
    expect(Mof.incorporating(ParameterModel)).toBe(M2AbstractParameter);
  });

  it('initialised from a stored ParameterModel\'s JSON it carries that model, typed and JSON-equal — the shape P4 resolve rehydrates', () => {
    const uuid = crypto.randomUUID();
    const stored = JSON.parse(JSON.stringify({ uuid: uuid, name: 'seedName' })); // as the store reads a unit back: parsed JSON (ScenarioIndex.get)
    const component = new M2AbstractParameter().init(stored);
    expect(component.unit).toBeInstanceOf(ParameterModel); // the PUBLIC model accessor is .unit (UcpUnit.model is protected)
    expect(component.uuid).toBe(uuid);
    expect(Reflect.get(component.unit, 'name')).toBe('seedName');
  });
});
