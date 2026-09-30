import { describe, expect, it } from 'vitest';
import { Model } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Model.js';
import { RadicalOopGate } from '../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';

describe('RadicalOopGate', () => {
  it('passes a class with the spec §3 shape', () => {
    class Good {
      private model: Partial<Model> = {};
      private initialized = false;
      constructor() {}
      init(model: Partial<Model> = {}): this {
        this.model = model;
        this.initialized = true;
        return this;
      }
      get isInitialized(): boolean {
        return this.initialized;
      }
    }
    expect(new RadicalOopGate().init().check(Good)).toEqual([]);
  });

  it('is failable: names every violation of a bad class', () => {
    class Bad {
      private model: Partial<Model> = { seeded: true } as Partial<Model>;
      private initialized = true;
      constructor() {}
      init(model: Partial<Model> = {}): Bad {
        this.model = model;
        this.initialized = false;
        return new Bad();
      }
      get isInitialized(): boolean {
        return this.initialized;
      }
    }
    const violations = new RadicalOopGate().init().check(Bad);
    expect(violations).toHaveLength(4);
    expect(violations.join('\n')).toMatch(/model before init\(\)/);
    expect(violations.join('\n')).toMatch(/true before init\(\)/);
    expect(violations.join('\n')).toMatch(/does not return this/);
    expect(violations.join('\n')).toMatch(/false after init\(\)/);
  });

  it('gates itself', () => {
    expect(new RadicalOopGate().init().check(RadicalOopGate)).toEqual([]);
  });
});
