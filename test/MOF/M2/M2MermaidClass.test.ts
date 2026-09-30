import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2MermaidClass } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2MermaidClass/latest/src/ts/EAM/layer2/M2MermaidClass.js';
import { RadicalOopGate } from '../../../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { CatalogOracle } from '../../CatalogOracle.js';

describe('M2MermaidClass', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M2MermaidClass)).toEqual([]);
    const m2 = new M2MermaidClass().init();
    expect(m2.language).toBe('Mermaid');
    expect(m2.extension).toBe('mmd');
  });

  it('renders every existing M1 class as a Mermaid classDiagram carrying its uuid', () => {
    const catalog = new M1Catalog().init();
    const m1s = new M2MermaidClass().init().createExisting(catalog);
    expect(new CatalogOracle().init().differences(m1s.map((c) => c.name)), 'renderer output vs the catalog').toEqual([]);
    for (const [i, m1] of m1s.entries()) {
      const mmd = m1.toSource();
      expect(mmd, m1.name).toMatch(/^classDiagram\n/);
      expect(mmd, m1.name).toContain(catalog.classes()[i]?.uuid ?? 'no-uuid');
      expect(mmd, m1.name).toMatch(new RegExp(`  class ${m1.name}(~[\\w, ]+~)? \\{`));
    }
  });

  it('carries abstract, inheritance, visibility, static and getters in Mermaid syntax', () => {
    const catalog = new M1Catalog().init();
    const m2 = new M2MermaidClass().init();
    const typed = m2.create(catalog.typedModelClass()).toSource();
    expect(typed).toContain('    <<abstract>>');
    expect(typed).toContain('  Model <|-- TypedModel');
    const ucp = m2.create(catalog.ucpUnitClass()).toSource();
    expect(ucp).toContain('    #Partial~M~ model');
    expect(ucp).toContain('    +init(json) this');
    expect(ucp).toContain('    +isInitialized boolean');
    expect(ucp).toContain('    #defaults() Init<M>');
    expect(ucp).toContain('  Unit <|.. UcpUnit');
    const component = m2.create(catalog.ucpComponentClass()).toSource();
    expect(component).toContain('  Displayable <|.. UcpComponent');
    expect(component).toContain('  Component <|.. UcpComponent');
    expect(component).toContain('  UcpUnit <|-- UcpComponent');
    const displayable = m2.create(catalog.displayableClass()).toSource();
    expect(displayable).toContain('    <<interface>>');
    expect(displayable).toContain('    +displayName* string');
    expect(displayable).toContain('  Interface <|-- Displayable');
    expect(displayable).not.toContain('constructor');
    const web4mda = m2.create(catalog.web4MDAClass()).toSource();
    expect(web4mda).toContain('  UcpComponent <|-- Web4MDA');
    expect(web4mda).toContain('    +start(argv, entry)$ boolean');
    expect(web4mda).not.toContain('<|..');
  });

  it('derives nothing (no Mermaid renderer on the host; GitHub renders .mmd natively)', async () => {
    const catalog = new M1Catalog().init();
    const m1 = new M2MermaidClass().init().create(catalog.modelClass());
    expect(await new M2MermaidClass().init().derived(m1, catalog.layout('/nonexistent'))).toEqual([]);
  });

  it('INC-1b: the catalog oracle is FAILABLE — a M2MermaidClass that drops one class is RED (output vs catalog, never output vs itself)', () => {
    class Dropping extends M2MermaidClass {
      override createExisting(catalog: M1Catalog): ReturnType<M2MermaidClass['createExisting']> {
        return super.createExisting(catalog).slice(1);
      }
    }
    const catalog = new M1Catalog().init();
    const produced = new Dropping().init().createExisting(catalog).map((c) => c.name);
    expect(new CatalogOracle().init(catalog).differences(produced)).toEqual([`missing ${catalog.classes()[0]?.name ?? ''}`]);
  });
});
