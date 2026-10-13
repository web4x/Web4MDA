// test-subject: M2AbstractTypeAlias — the UcpComponent INCORPORATING a stored TypeAliasModel (plan 2026-10-11-namespace-root-and-component-typed-iors.md ruling 4, P3)
import { describe, expect, it } from 'vitest';
import { Mof } from '../../../../../latest/src/ts/EAM/layer2/Mof.js';
import { TypeAliasModel } from '../../../../../latest/src/ts/EAM/layer3/TypeAliasModel.js';
import { M2AbstractTypeAlias } from '../src/ts/EAM/layer2/M2AbstractTypeAlias.js';

describe('M2AbstractTypeAlias — incorporates TypeAliasModel (P3, ruling 4)', () => {
  it('its OWN static mark names TypeAliasModel and EQUALS its own binding UcpComponent<TypeAliasModel>', () => {
    expect(Object.getOwnPropertyDescriptor(M2AbstractTypeAlias, 'incorporates')?.get?.call(M2AbstractTypeAlias)).toBe(TypeAliasModel);
    expect(Mof.of(M2AbstractTypeAlias).modelClass).toBe(TypeAliasModel);
  });

  it('Mof.incorporating(TypeAliasModel) answers THIS component — the map that types a stored TypeAliasModel unit (P4)', () => {
    expect(Mof.incorporating(TypeAliasModel)).toBe(M2AbstractTypeAlias);
  });

  it('initialised from a stored TypeAliasModel\'s JSON it carries that model, typed and JSON-equal — the shape P4 resolve rehydrates', () => {
    const uuid = crypto.randomUUID();
    const stored = JSON.parse(JSON.stringify({ uuid: uuid, name: 'seedName' })); // as the store reads a unit back: parsed JSON (ScenarioIndex.get)
    const component = new M2AbstractTypeAlias().init(stored);
    expect(component.unit).toBeInstanceOf(TypeAliasModel); // the PUBLIC model accessor is .unit (UcpUnit.model is protected)
    expect(component.uuid).toBe(uuid);
    expect(Reflect.get(component.unit, 'name')).toBe('seedName');
  });
});
