// test-subject: M2AbstractMethod — the UcpComponent INCORPORATING a stored MethodModel (plan 2026-10-11-namespace-root-and-component-typed-iors.md ruling 4, P3)
import { describe, expect, it } from 'vitest';
import { Mof } from '../../../../../latest/src/ts/EAM/layer2/Mof.js';
import { MethodModel } from '../../../../../latest/src/ts/EAM/layer3/MethodModel.js';
import { M2AbstractMethod } from '../src/ts/EAM/layer2/M2AbstractMethod.js';

describe('M2AbstractMethod — incorporates MethodModel (P3, ruling 4)', () => {
  it('its OWN static mark names MethodModel and EQUALS its own binding UcpComponent<MethodModel>', () => {
    expect(Object.getOwnPropertyDescriptor(M2AbstractMethod, 'incorporates')?.get?.call(M2AbstractMethod)).toBe(MethodModel);
    expect(Mof.of(M2AbstractMethod).modelClass).toBe(MethodModel);
  });

  it('Mof.incorporating(MethodModel) answers THIS component — the map that types a stored MethodModel unit (P4)', () => {
    expect(Mof.incorporating(MethodModel)).toBe(M2AbstractMethod);
  });

  it('initialised from a stored MethodModel\'s JSON it carries that model, typed and JSON-equal — the shape P4 resolve rehydrates', () => {
    const uuid = crypto.randomUUID();
    const stored = JSON.parse(JSON.stringify({ uuid: uuid, name: 'seedName' })); // as the store reads a unit back: parsed JSON (ScenarioIndex.get)
    const component = new M2AbstractMethod().init(stored);
    expect(component.unit).toBeInstanceOf(MethodModel); // the PUBLIC model accessor is .unit (UcpUnit.model is protected)
    expect(component.uuid).toBe(uuid);
    expect(Reflect.get(component.unit, 'name')).toBe('seedName');
  });
});
