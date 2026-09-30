import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2PlantUmlClass } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2PlantUmlClass/latest/src/ts/EAM/layer2/M2PlantUmlClass.js';
import { RadicalOopGate } from '../../../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { CatalogOracle } from '../../CatalogOracle.js';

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
    expect(new CatalogOracle().init().differences(m1s.map((c) => c.name)), 'renderer output vs the catalog').toEqual([]);
    for (const [i, m1] of m1s.entries()) {
      const puml = m1.toSource();
      expect(puml, m1.name).toMatch(/^@startuml\n/);
      expect(puml, m1.name).toMatch(/\n@enduml\n$/);
      expect(puml, m1.name).toContain(catalog.classes()[i]?.uuid ?? 'no-uuid');
      if (catalog.classes()[i]?.isInterface === true) expect(puml, m1.name).not.toContain('constructor');
      else expect(puml, m1.name).toContain('+constructor()');
    }
  });

  it('carries abstract, extends, visibility, static and getters in PlantUML syntax', () => {
    const catalog = new M1Catalog().init();
    const m2 = new M2PlantUmlClass().init();
    expect(m2.create(catalog.typedModelClass()).toSource()).toContain('abstract class TypedModel extends Model {');
    const ucp = m2.create(catalog.ucpUnitClass()).toSource();
    expect(m2.create(catalog.ucpComponentClass()).toSource()).toContain('abstract class UcpComponent<M extends Model = Model> extends UcpUnit implements Displayable, Component, Folder {');
    expect(ucp).toContain('abstract class UcpUnit<M extends Model = Model> extends File implements Unit {');
    expect(ucp).toContain('  #model: Partial<M> = {}');
    expect(ucp).toContain('  +init(json: Init<M> | M): this');
    expect(ucp).toContain('  +isInitialized: boolean');
    expect(ucp).toContain('  #defaults(): Init<M>');
    const displayable = m2.create(catalog.displayableClass()).toSource();
    expect(displayable).toContain('interface Displayable extends Interface {');
    expect(displayable).toContain('  +{abstract} displayName: string');
    expect(displayable).not.toContain('constructor');
    const web4mda = m2.create(catalog.web4MDAClass()).toSource();
    expect(web4mda).toContain('class Web4MDA extends UcpComponent {');
    expect(web4mda).toContain('  +{static} start(argv: readonly string[], entry: string): boolean');
  });

  it('INC-1b: the catalog oracle is FAILABLE — a M2PlantUmlClass that drops one class is RED (output vs catalog, never output vs itself)', () => {
    class Dropping extends M2PlantUmlClass {
      override createExisting(catalog: M1Catalog): ReturnType<M2PlantUmlClass['createExisting']> {
        return super.createExisting(catalog).slice(1);
      }
    }
    const catalog = new M1Catalog().init();
    const produced = new Dropping().init().createExisting(catalog).map((c) => c.name);
    expect(new CatalogOracle().init(catalog).differences(produced)).toEqual([`missing ${catalog.classes()[0]?.name ?? ''}`]);
  });
});
