// test-subject: Mof — a loaded class asked by NAME, refused by name both ways (P2a, oopPO Q2 ruling L2, condition 1)
import { describe, expect, it } from 'vitest';
import { Ior } from '../../Ior/latest/src/ts/EAM/layer2/Ior.js';
import { Mof } from '../src/ts/EAM/layer2/Mof.js';
import { UcpUnit } from '../src/ts/EAM/layer2/UcpUnit.js';
import { InternetProfile } from '../../Ior/InternetProfile/latest/src/ts/EAM/layer2/InternetProfile.js';
import { ScenarioIndex } from '../../ScenarioIndex/latest/src/ts/EAM/layer2/ScenarioIndex.js';
import { ScenarioIndexModel } from '../../ScenarioIndex/latest/src/ts/EAM/layer3/ScenarioIndexModel.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { Loaded } from './Loaded.js';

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

describe('NO Ior loaded → ownIor (both calls) and toReference REFUSE BY NAME, never let undefined flow (P2b step 0, oopPO)', async () => {
  const registry = new Registry().init();
  const loaded = await new Loaded().init();
  /** The ONE store this arm opens and closes itself — every ownIor precondition before the Ior check is satisfied. */
  const store = (): ScenarioIndex =>
    new ScenarioIndex().init(
      new ScenarioIndexModel().init({
        name: 'p2b-step0',
        storeOutput: new M1Catalog().init().storeOutputTail(),
        profile: new InternetProfile().init({ name: '', tag: 0, host: 'p2b.example', port: 1, objectKey: undefined }),
      }),
    );
  /** A loaded unit WITH its own uuid — derived from the loaded components, never a hand-picked class. */
  const unitWithUuid = (): UcpUnit => {
    for (const name of loaded.components) {
      const unit = loaded.instance(name);
      if (unit === undefined) continue;
      unit.init();
      if (unit.uuid !== '') return unit;
    }
    throw new Error('fixture: no loaded unit has a uuid');
  };

  it('a UNIT: GREEN with Ior; seed NO Ior → ownIor AND toReference RED naming the missing Ior; revert → GREEN', () => {
    const unit = unitWithUuid();
    const key = registry.keyOf(Ior);
    Mof.open(store());
    try {
      expect(String(unit.ownIor).startsWith('ior:instance://p2b.example:1/')).toBe(true);
      registry.delete(key);
      try {
        expect(Mof.loadedClassNamed('Ior')).toBeUndefined();
        expect(() => unit.ownIor).toThrow('UcpUnit.ownIor: the Ior class is not loaded (rule 8)');
        expect(() => unit.toReference()).toThrow('UcpUnit.ownIor: the Ior class is not loaded (rule 8)');
      } finally {
        registry.set(key, Ior);
      }
      expect(String(unit.ownIor).startsWith('ior:instance://p2b.example:1/')).toBe(true);
    } finally {
      Mof.close();
    }
  });

  it('an Ior PART: class-tagged JSON with Ior; seed NO Ior → toReference cannot classify the part — MEASURE what it does', () => {
    const part = new InternetProfile().init({ name: '', tag: 0, host: 'part.example', port: 2, objectKey: undefined });
    const key = registry.keyOf(Ior);
    Mof.open(store());
    try {
      expect(Reflect.get(Object(part.toReference()), 'class')).toBe(Mof.key(String(Reflect.get(InternetProfile, 'namespace')), 'InternetProfile'));
      registry.delete(key);
      try {
        expect(() => part.toReference()).toThrow('UcpUnit.ownIor: the Ior class is not loaded (rule 8)');
      } finally {
        registry.set(key, Ior);
      }
    } finally {
      Mof.close();
    }
  });
});
