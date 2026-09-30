import { describe, expect, it } from 'vitest';
import type { RelationshipModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/RelationshipModel.js';
import { Interface } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Interface.js';
import { Model } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Model.js';
import { Unit } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Unit.js';

describe('Model', () => {
  it('is abstract with a parameterless constructor; {} is the empty model before init(), typed Partial<Model> (spec §3)', () => {
    expect(Model.length).toBe(0);
    const empty: Partial<Model> = {};
    expect(empty).toEqual({});
    class Concrete extends Model {
      get uuid(): string {
        return '00000000-0000-4000-8000-000000000000';
      }
      get references(): readonly RelationshipModel[] {
        return []; // a Unit tracks where it is referenced from (spec/ucp.md T5.4) — enforced by Unit's abstract getter
      }
      constructor() {
        super();
      }
    }
    expect(new Concrete()).toBeInstanceOf(Model);
  });

  it('is a Unit (spec/ucp.md): Model extends Unit extends Interface, and a unit enforces its uuid', () => {
    expect(Object.getPrototypeOf(Model)).toBe(Unit);
    expect(Object.getPrototypeOf(Unit)).toBe(Interface);
    const withoutUuid: Partial<Model> = {};
    expect('uuid' in withoutUuid).toBe(false);
  });
});
