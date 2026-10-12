// test-subject: M3Import — the M3 class of imports (plan 2026-10-11 FORK 1 (a): spec/mof-self.md rule 2 holds by construction)
import { describe, expect, it } from 'vitest';
import { Mof } from '../../../../../latest/src/ts/EAM/layer2/Mof.js';
import { ImportModel } from '../../../../../latest/src/ts/EAM/layer3/ImportModel.js';
import { M3Import } from '../src/ts/EAM/layer2/M3Import.js';

describe('M3Import — the M3 element binding ImportModel (rule 2)', () => {
  it('binds M3Element<ImportModel> — the model the M2 component M2AbstractImport incorporates', () => {
    expect(Mof.of(M3Import).modelClass).toBe(ImportModel);
  });

  it('initialised with no model it answers its own defaults: named M3Import', () => {
    const element = new M3Import().init();
    expect(element.model).toBeInstanceOf(ImportModel);
    expect(Reflect.get(element.model, 'name')).toBe('M3Import');
  });
});
