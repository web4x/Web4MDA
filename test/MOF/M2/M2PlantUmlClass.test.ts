import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../src/MOF/M1/M1Catalog.js';
import { M2PlantUmlClass } from '../../../src/MOF/M2/M2PlantUmlClass.js';
import { RadicalOopGate } from '../../../src/RadicalOopGate.js';

describe('M2PlantUmlClass', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M2PlantUmlClass)).toEqual([]);
    const m2 = new M2PlantUmlClass().init();
    expect(m2.language).toBe('PlantUML');
    expect(m2.extension).toBe('puml');
  });

  it('renders every existing M1 class as a PlantUML class diagram carrying its uuid', () => {
    const catalog = new M1Catalog().init();
    const m1s = new M2PlantUmlClass().init().createExisting(catalog);
    expect(m1s.map((c) => c.name)).toEqual(['Model', 'TypedModel', 'ItemModel', 'AttributeModel', 'ParameterModel', 'MethodModel', 'RelationshipModel', 'ClassModel', 'PlantUmlServerModel', 'PlantUmlServer', 'RadicalOopGate', 'Web4MDAModel', 'Web4MDA']);
    for (const [i, m1] of m1s.entries()) {
      const puml = m1.toSource();
      expect(puml, m1.name).toMatch(/^@startuml\n/);
      expect(puml, m1.name).toMatch(/\n@enduml\n$/);
      expect(puml, m1.name).toContain(catalog.classes()[i]?.uuid ?? 'no-uuid');
      expect(puml, m1.name).toContain('+constructor()');
    }
  });

  it('carries abstract, extends, visibility, static and getters in PlantUML syntax', () => {
    const catalog = new M1Catalog().init();
    const m2 = new M2PlantUmlClass().init();
    expect(m2.create(catalog.typedModelClass()).toSource()).toContain('abstract class TypedModel extends Model {');
    const web4mda = m2.create(catalog.web4MDAClass()).toSource();
    expect(web4mda).toContain('  -model: Model = {}');
    expect(web4mda).toContain('  +init(model: Model): this');
    expect(web4mda).toContain('  +isInitialized: boolean');
    expect(web4mda).toContain('  +{static} start(argv: readonly string[], entry: string): boolean');
  });
});
