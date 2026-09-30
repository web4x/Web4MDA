import { describe, expect, it } from 'vitest';
import { RelationshipModel } from '../../../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/RelationshipModel.js';
import { M3Attribute } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M3/M3Attribute/latest/src/ts/EAM/layer2/M3Attribute.js';
import { M3Class } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M3/M3Class/latest/src/ts/EAM/layer2/M3Class.js';
import { M3Method } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M3/M3Method/latest/src/ts/EAM/layer2/M3Method.js';
import { M3Relationship } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M3/M3Relationship/latest/src/ts/EAM/layer2/M3Relationship.js';
import { RadicalOopGate } from '../../../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';

describe('M3Relationship — minimal M3: a class CONTAINS attributes and methods (Tron)', () => {
  it('M3Method and M3Relationship have the radical-OOP shape (spec §3) and name themselves', () => {
    for (const ctor of [M3Method, M3Relationship]) {
      expect(new RadicalOopGate().init().check(ctor), ctor.name).toEqual([]);
      expect(new ctor().init().name, ctor.name).toBe(ctor.name);
    }
    expect(new M3Relationship().init().kind).toBe('');
  });

  it('M3Class contains M3Attribute, M3Method and M3Relationship — as relationships, each an M3 element with a uuid', () => {
    const contained = new M3Class().init().contained;
    expect(contained.map((r) => [r.source, r.kind, r.target])).toEqual([
      ['M3Class', 'contains', 'M3Attribute'],
      ['M3Class', 'contains', 'M3Method'],
      ['M3Class', 'contains', 'M3Relationship'],
    ]);
    for (const r of contained) {
      expect(r).toBeInstanceOf(M3Relationship);
      expect(r.isInitialized).toBe(true);
      expect(r.name).toBe(`${r.source} contains ${r.target}`);
      expect(r.unit.uuid).toMatch(/^[0-9a-f-]{36}$/);
    }
    expect(new Set(contained.map((r) => r.unit.uuid)).size).toBe(3);
  });

  it('the targets are the M3 elements themselves, not literals: their names come from the elements', () => {
    const [attribute, method, relationship] = new M3Class().init().contained;
    expect(attribute?.target).toBe(new M3Attribute().init().name);
    expect(method?.target).toBe(new M3Method().init().name);
    expect(relationship?.target).toBe(new M3Relationship().init().name);
  });

  it('is failable: a relationship built from a foreign model is not a containment', () => {
    const r = new M3Relationship().init(new RelationshipModel());
    expect(r.kind).not.toBe('contains');
    expect(new M3Class().init().contained.map((c) => c.kind)).not.toContain(r.kind);
  });

  it('an uninitialised M3Class contains nothing; init() is what establishes the M3 relationships', () => {
    expect(new M3Class().contained).toEqual([]);
  });
});
