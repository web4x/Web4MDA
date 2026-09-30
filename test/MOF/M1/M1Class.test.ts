import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { M1Class } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Class/latest/src/ts/EAM/layer2/M1Class.js';

describe('M1Class', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M1Class)).toEqual([]);
  });

  it('answers honestly without a metaclass', () => {
    const m1 = new M1Class().init();
    expect(m1.name).toBe('M1Class');
    expect(m1.toSource()).toBe('');
  });
});
