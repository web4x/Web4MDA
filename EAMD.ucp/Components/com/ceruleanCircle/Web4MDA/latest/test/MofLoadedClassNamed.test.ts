// test-subject: Mof — a loaded class asked by NAME, refused by name both ways (P2a, oopPO Q2 ruling L2, condition 1)
import { describe, expect, it } from 'vitest';
import { Ior } from '../../Ior/latest/src/ts/EAM/layer2/Ior.js';
import { Mof } from '../src/ts/EAM/layer2/Mof.js';
import { UcpUnit } from '../src/ts/EAM/layer2/UcpUnit.js';

/** Mof's registry, reached only to SEED and REVERT (private static map) — the seeds never leak past their test. */
class Registry {
  private map: Map<string, object> = new Map();
  constructor() {}
  init(): this {
    this.map = Reflect.get(Mof, 'loaded') as Map<string, object>;
    return this;
  }
  /** The registry key the real class is loaded under — DERIVED, never typed. */
  keyOf(ctor: object): string {
    const key = [...this.map.entries()].find(([, c]) => c === ctor)?.[0];
    if (key === undefined) throw new Error('fixture: the class is not loaded');
    return key;
  }
  set(key: string, ctor: object): void {
    this.map.set(key, ctor);
  }
  delete(key: string): void {
    this.map.delete(key);
  }
}

describe('Mof.loadedClassNamed — asked by NAME, no namespace spelled; refused by name both ways (P2a L2)', () => {
  const registry = new Registry().init();

  it('GREEN: the ONE loaded Ior is answered by its name alone', () => {
    expect(Mof.loadedClassNamed('Ior')).toBe(Ior);
  });

  it('seed a TWIN Ior in another namespace → RED naming BOTH namespaces; revert → GREEN', () => {
    const realNamespace = registry.keyOf(Ior).slice(0, -'.Ior'.length);
    const twin = { Ior: class {} }.Ior;
    registry.set('Seed.Twin.Ior', twin);
    try {
      expect(() => Mof.loadedClassNamed('Ior')).toThrow(`Mof.loadedClassNamed: 'Ior' is ambiguous — loaded in ${realNamespace} and Seed.Twin`);
    } finally {
      registry.delete('Seed.Twin.Ior');
    }
    expect(Mof.loadedClassNamed('Ior')).toBe(Ior);
  });

  it('seed NO Ior → absent (undefined), and the caller REDs naming the missing class; revert → GREEN', () => {
    const key = registry.keyOf(Ior);
    registry.delete(key);
    try {
      expect(Mof.loadedClassNamed('Ior')).toBeUndefined();
      expect(() => UcpUnit.fromReference('ior:instance://localhost:1/Web.Seed.latest/00000000-0000-4000-8000-000000000000', [])).toThrow('UcpUnit.fromReference: the Ior class is not loaded');
    } finally {
      registry.set(key, Ior);
    }
    expect(Mof.loadedClassNamed('Ior')).toBe(Ior);
  });
});
