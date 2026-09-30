import { describe, expect, it } from 'vitest';
import { AttributeModel } from '../../../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/AttributeModel.js';
import { M2AbstractAttribute } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2AbstractAttribute/latest/src/ts/EAM/layer2/M2AbstractAttribute.js';
import { M2ES2020Attribute } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ES2020Attribute/latest/src/ts/EAM/layer2/M2ES2020Attribute.js';
import { M2MermaidAttribute } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2MermaidAttribute/latest/src/ts/EAM/layer2/M2MermaidAttribute.js';
import { M2PlantUmlAttribute } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2PlantUmlAttribute/latest/src/ts/EAM/layer2/M2PlantUmlAttribute.js';
import { M2TypescriptAttribute } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2TypescriptAttribute/latest/src/ts/EAM/layer2/M2TypescriptAttribute.js';
import { M3Attribute } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M3/M3Attribute/latest/src/ts/EAM/layer2/M3Attribute.js';
import { RadicalOopGate } from '../../../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';

/** One attribute model, rendered by every language — the thing Tron asked to be modelled. */
class ModelAttribute {
  private model: AttributeModel = new AttributeModel();
  constructor() {}
  init(): this {
    this.model.name = 'model';
    this.model.type = 'Model';
    this.model.visibility = 'private';
    this.model.initializer = '{}';
    return this;
  }
  get attribute(): AttributeModel {
    return this.model;
  }
}

describe('M3Attribute', () => {
  it('has the radical-OOP shape (spec §3) and names itself', () => {
    expect(new RadicalOopGate().init().check(M3Attribute)).toEqual([]);
    expect(new M3Attribute().init().name).toBe('M3Attribute');
  });

  it('instantiates an M2 attribute with its model (generic construction, no ctor args)', () => {
    const a = new ModelAttribute().init().attribute;
    const m2 = new M2AbstractAttribute().init(a);
    expect(m2).toBeInstanceOf(M2AbstractAttribute);
    expect(m2.isInitialized).toBe(true);
    expect(m2.name).toBe('model');
    expect(m2.uuid).toBe(a.uuid);
  });

  it('every M2 attribute class has the §3 shape and creates itself through M3Attribute', () => {
    for (const ctor of [M2AbstractAttribute, M2TypescriptAttribute, M2ES2020Attribute, M2PlantUmlAttribute, M2MermaidAttribute]) {
      expect(new RadicalOopGate().init().check(ctor), ctor.name).toEqual([]);
      expect(new ctor().init(), ctor.name).toBeInstanceOf(ctor);
      expect(new ctor().init().isInitialized, ctor.name).toBe(true);
    }
  });

  it('the SAME attribute model renders differently in every language (same uuid, different syntax)', () => {
    const a = new ModelAttribute().init().attribute;
    const rendered = {
      abstract: new M2AbstractAttribute().init(a).toSource(),
      typescript: new M2TypescriptAttribute().init(a).toSource(),
      es2020: new M2ES2020Attribute().init(a).toSource(),
      plantuml: new M2PlantUmlAttribute().init(a).toSource(),
      mermaid: new M2MermaidAttribute().init(a).toSource(),
    };
    expect(rendered).toEqual({
      abstract: 'model: Model = {}',
      typescript: 'private model: Model = {};',
      es2020: 'model = {};',
      plantuml: '-model: Model = {}',
      mermaid: '-Model model',
    });
    expect(new Set(Object.values(rendered)).size).toBe(5);
    for (const ctor of [M2TypescriptAttribute, M2ES2020Attribute, M2PlantUmlAttribute, M2MermaidAttribute]) {
      expect(new ctor().init(a).uuid, ctor.name).toBe(a.uuid);
    }
  });

  it('TypeScript is the only language that renders override; Mermaid maps generics to ~', () => {
    const a = new AttributeModel();
    a.name = 'name';
    a.initializer = "'Web4MDA'";
    a.isOverride = true;
    expect(new M2TypescriptAttribute().init(a).toSource()).toBe("override name = 'Web4MDA';");
    expect(new M2ES2020Attribute().init(a).toSource()).toBe("name = 'Web4MDA';");
    const list = new AttributeModel();
    list.name = 'items';
    list.type = 'Array<Unit>';
    expect(new M2MermaidAttribute().init(list).toSource()).toBe('+Array~Unit~ items');
  });
});
