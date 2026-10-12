// test-subject: M3TypeAlias — the M3 class of type aliases (plan 2026-10-11 FORK 1 (a): spec/mof-self.md rule 2 holds by construction)
import { describe, expect, it } from 'vitest';
import { Mof } from '../../../../../latest/src/ts/EAM/layer2/Mof.js';
import { TypeAliasModel } from '../../../../../latest/src/ts/EAM/layer3/TypeAliasModel.js';
import { M3TypeAlias } from '../src/ts/EAM/layer2/M3TypeAlias.js';

describe('M3TypeAlias — the M3 element binding TypeAliasModel (rule 2)', () => {
  it('binds M3Element<TypeAliasModel> — the model the M2 component M2AbstractTypeAlias incorporates', () => {
    expect(Mof.of(M3TypeAlias).modelClass).toBe(TypeAliasModel);
  });

  it('initialised with no model it answers its own defaults: named M3TypeAlias', () => {
    const element = new M3TypeAlias().init();
    expect(element.model).toBeInstanceOf(TypeAliasModel);
    expect(Reflect.get(element.model, 'name')).toBe('M3TypeAlias');
  });
});
