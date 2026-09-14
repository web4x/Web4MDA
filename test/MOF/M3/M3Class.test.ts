import { describe, expect, it } from 'vitest';
import { RadicalOopGate } from '../../../src/RadicalOopGate.js';
import { M2AbstractClass } from '../../../src/MOF/M2/M2AbstractClass.js';
import { M2ES2020Class } from '../../../src/MOF/M2/M2ES2020Class.js';
import { M2TypescriptClass } from '../../../src/MOF/M2/M2TypescriptClass.js';
import { M3Class } from '../../../src/MOF/M3/M3Class.js';

describe('M3Class', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M3Class)).toEqual([]);
    expect(new M3Class().init().name).toBe('M3Class');
  });

  it('creates an instance M2AbstractClass', () => {
    const m2 = new M3Class().init().createM2AbstractClass();
    expect(m2).toBeInstanceOf(M2AbstractClass);
    expect(m2.isInitialized).toBe(true);
    expect(m2.name).toBe('M2AbstractClass');
    expect(m2.language).toBe('TypeScript');
  });

  it('creates M2TypescriptClass and M2ES2020Class instances', () => {
    const m3 = new M3Class().init();
    const ts = m3.createM2TypescriptClass();
    const es = m3.createM2ES2020Class();
    expect(ts).toBeInstanceOf(M2TypescriptClass);
    expect(ts.language).toBe('TypeScript');
    expect(es).toBeInstanceOf(M2ES2020Class);
    expect(es).not.toBeInstanceOf(M2TypescriptClass);
    expect(es.language).toBe('ES2020');
  });

  it('createInstances() yields exactly the three M2 classes, all initialized', () => {
    const instances = new M3Class().init().createInstances();
    expect(instances.map((i) => i.name)).toEqual(['M2AbstractClass', 'M2TypescriptClass', 'M2ES2020Class']);
    expect(instances.every((i) => i.isInitialized)).toBe(true);
  });
});
