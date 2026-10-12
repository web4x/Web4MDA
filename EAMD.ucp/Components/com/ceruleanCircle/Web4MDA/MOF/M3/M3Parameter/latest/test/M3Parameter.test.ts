// test-subject: M3Parameter — the M3 class of parameters (plan 2026-10-11 FORK 1 (a): spec/mof-self.md rule 2 holds by construction)
import { describe, expect, it } from 'vitest';
import { Mof } from '../../../../../latest/src/ts/EAM/layer2/Mof.js';
import { ParameterModel } from '../../../../../latest/src/ts/EAM/layer3/ParameterModel.js';
import { M3Parameter } from '../src/ts/EAM/layer2/M3Parameter.js';

describe('M3Parameter — the M3 element binding ParameterModel (rule 2)', () => {
  it('binds M3Element<ParameterModel> — the model the M2 component M2AbstractParameter incorporates', () => {
    expect(Mof.of(M3Parameter).modelClass).toBe(ParameterModel);
  });

  it('initialised with no model it answers its own defaults: named M3Parameter', () => {
    const element = new M3Parameter().init();
    expect(element.model).toBeInstanceOf(ParameterModel);
    expect(Reflect.get(element.model, 'name')).toBe('M3Parameter');
  });
});
