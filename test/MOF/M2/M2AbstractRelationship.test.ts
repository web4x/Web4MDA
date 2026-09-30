import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../../../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ClassModel.js';
import { RelationshipModel } from '../../../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/RelationshipModel.js';
import { M1Catalog } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2AbstractCollection } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2AbstractCollection/latest/src/ts/EAM/layer2/M2AbstractCollection.js';
import { M2AbstractRelationship } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2AbstractRelationship/latest/src/ts/EAM/layer2/M2AbstractRelationship.js';
import { M2ES2020Class } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';
import { M2MermaidClass } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2MermaidClass/latest/src/ts/EAM/layer2/M2MermaidClass.js';
import { M2PlantUmlClass } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2PlantUmlClass/latest/src/ts/EAM/layer2/M2PlantUmlClass.js';
import { M2ThinglishClass } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ThinglishClass/latest/src/ts/EAM/layer2/M2ThinglishClass.js';
import { M2TypescriptClass } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { M3Relationship } from '../../../Components/com/ceruleanCircle/Web4MDA/MOF/M3/M3Relationship/latest/src/ts/EAM/layer2/M3Relationship.js';
import { RadicalOopGate } from '../../../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { Source } from '../../Source.js';

/** The two ends of the fundamental tree (Tron): a parent 0..1, a children collection 0..n. */
class TreeEnds {
  private parentEnd: RelationshipModel = new RelationshipModel();
  private childrenEnd: RelationshipModel = new RelationshipModel();
  constructor() {}
  init(): this {
    this.parentEnd.name = 'parent';
    this.parentEnd.source = 'Tree';
    this.parentEnd.target = 'Tree';
    this.parentEnd.multiplicity = '0..1';
    this.parentEnd.kind = 'containedBy';
    this.childrenEnd.name = 'children';
    this.childrenEnd.source = 'Tree';
    this.childrenEnd.target = 'Tree';
    this.childrenEnd.multiplicity = '0..n';
    this.childrenEnd.kind = 'contains';
    return this;
  }
  get parent(): RelationshipModel {
    return this.parentEnd;
  }
  get children(): RelationshipModel {
    return this.childrenEnd;
  }
}

describe('M2AbstractRelationship ← M2AbstractCollection — a relationship end with multiplicity (Tron)', () => {
  it('both have the §3 shape and create themselves through M3Relationship; a collection IS a relationship', () => {
    for (const ctor of [M2AbstractRelationship, M2AbstractCollection]) {
      expect(new RadicalOopGate().init().check(ctor), ctor.name).toEqual([]);
      expect(new ctor().init(), ctor.name).toBeInstanceOf(ctor);
      expect(new ctor().init().isInitialized, ctor.name).toBe(true);
    }
    expect(new M2AbstractCollection().init()).toBeInstanceOf(M2AbstractRelationship);
    expect(new M2AbstractCollection().init()).toBeInstanceOf(M2AbstractCollection);
  });

  it('a relationship is 0..1 by default (one other thing, or none); a collection is 0..n (many)', () => {
    const one = new M2AbstractRelationship().init();
    const many = new M2AbstractCollection().init();
    expect([one.multiplicity, one.isMany, one.isOptional]).toEqual(['0..1', false, true]);
    expect([many.multiplicity, many.isMany, many.isOptional]).toEqual(['0..n', true, true]);
    const exactlyOne = new RelationshipModel();
    exactlyOne.multiplicity = '1';
    expect([new M2AbstractRelationship().init(exactlyOne).isMany, new M2AbstractRelationship().init(exactlyOne).isOptional]).toEqual([false, false]);
    const atLeastOne = new RelationshipModel();
    atLeastOne.multiplicity = '1..n';
    expect([new M2AbstractCollection().init(atLeastOne).isMany, new M2AbstractCollection().init(atLeastOne).isOptional]).toEqual([true, false]);
  });

  it('the tree: parent is a relationship 0..1, children a collection 0..n — same uuid as their models, language-independent facts', () => {
    const ends = new TreeEnds().init();
    const parent = new M2AbstractRelationship().init(ends.parent);
    const children = new M2AbstractCollection().init(ends.children);
    expect([parent.name, parent.source, parent.target, parent.kind, parent.multiplicity]).toEqual(['parent', 'Tree', 'Tree', 'containedBy', '0..1']);
    expect([children.name, children.source, children.target, children.kind, children.multiplicity]).toEqual(['children', 'Tree', 'Tree', 'contains', '0..n']);
    expect([parent.uuid, children.uuid]).toEqual([ends.parent.uuid, ends.children.uuid]);
    expect([parent.toSource(), children.toSource()]).toEqual(['parent: Tree 0..1', 'children: Tree 0..n']);
  });

  it('Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Tree.ts is the TreeNode (Tron 2026-09-30): parent 0..1 AND children C 0..n (C = Tree), extends Interface; Container retired — reproduced from the model', () => {
    const catalog = new M1Catalog().init();
    const tree = catalog.treeClass();
    expect(tree.isInterface).toBe(true);
    expect(tree.methods).toEqual([]);
    expect(tree.typeParameters).toEqual(['C extends Tree<any> = Tree<any>']);
    const ends = (c: ClassModel): RelationshipModel[] => c.relationships.filter((r) => r.kind === 'contains' || r.kind === 'containedBy');
    expect(ends(tree).map((r) => [r.name, r.target, r.multiplicity, r.kind])).toEqual([
      ['parent', 'Tree', '0..1', 'containedBy'],
      ['children', 'C', '0..n', 'contains'],
    ]);
    expect(tree.typeArguments).toEqual({});
    expect(tree.superclass).toBe('Interface');
    expect(tree.relationships.filter((r) => r.kind === 'generalization').map((r) => r.target)).toEqual(['Interface']);
    expect(catalog.classes().some((c) => c.name === 'Container')).toBe(false);
    const ts = new M2TypescriptClass().init();
    expect(ts.create(tree).toSource()).toContain('export abstract class Tree<C extends Tree<any> = Tree<any>> extends Interface {');
    expect(ts.create(tree).toSource()).toContain('  abstract get parent(): Tree | undefined;');
    expect(ts.create(tree).toSource()).toContain('  abstract get children(): readonly C[];');
    expect(readFileSync(new Source().init().of('Tree'), 'utf8')).toContain('  abstract get parent(): Tree | undefined;');
    expect(readFileSync(new Source().init().of('Tree'), 'utf8')).toContain('  abstract get children(): readonly C[];');
  });

  it('every language renders a relationship end its own way; the same two ends, five renderings', () => {
    const catalog = new M1Catalog().init();
    const render = (language: M2ES2020Class): string => language.create(catalog.treeClass()).toSource();
    const rendered = {
      es2020: render(new M2ES2020Class().init()),
      thinglish: render(new M2ThinglishClass().init()),
      plantuml: render(new M2PlantUmlClass().init()),
      mermaid: render(new M2MermaidClass().init()),
    };
    expect(rendered.es2020).not.toContain('parent');
    expect(rendered.es2020).not.toContain('children');
    expect(rendered.es2020).toContain('export class Tree extends Interface {');
    expect(rendered.thinglish).toContain("  get parent() {\n    throw new Error('Tree.parent: interface member');\n  }");
    expect(rendered.thinglish).toContain("  get children() {\n    throw new Error('Tree.children: interface member');\n  }");
    expect(rendered.plantuml).toContain('  +parent: Tree [0..1]');
    expect(rendered.plantuml).toContain('  +children: C [0..n]');
    expect(rendered.mermaid).toContain('    +Tree parent');
    expect(rendered.mermaid).toContain('    +List~C~ children');
    expect(rendered.mermaid).toContain('  class Tree~C~ {');
  });

  it('in a CLASS (not an interface) an end is a field: parent = undefined, children = []; an end the class implements by its OWN accessor is that accessor', () => {
    const catalog = new M1Catalog().init();
    const c = catalog.treeClass();
    c.isInterface = false;
    c.isAbstract = false;
    c.name = 'Node';
    c.relationships = c.relationships.filter((r) => r.kind !== 'generalization');
    c.imports = [];
    c.typeArguments = {};
    expect(new M2TypescriptClass().init().create(c).toSource()).toContain('  parent: Tree | undefined = undefined;\n  children: C[] = [];');
    expect(new M2ES2020Class().init().create(c).toSource()).toContain('  parent = undefined;\n  children = [];');
    // fixture: UcpComponent — its `children` end is implemented by its OWN accessor (Package no longer redefines children:
    // a container's children is NEVER a filtered view, ucp.md T6 as ruled 2026-09-30)
    const component = catalog.ucpComponentClass();
    expect(component.relationships.filter((r) => r.kind === 'contains').map((r) => [r.name, r.target, r.redefines])).toEqual([['children', 'UcpUnit', 'children']]);
    const ts = new M2TypescriptClass().init().create(component).toSource();
    expect(ts).toContain('  override get children(): readonly UcpUnit[] {');
    expect(ts).not.toContain('  override children: UcpUnit[] = [];'); // the getter IS the end: no second, field member
    const es = new M2ES2020Class().init().create(component).toSource();
    expect(es).toContain('  get children() {');
    expect(es).not.toContain('  children = [];');
    component.methods = component.methods.filter((m) => m.name !== 'children'); // the seed: drop the accessor
    expect(new M2TypescriptClass().init().create(component).toSource()).toContain('  override children: UcpUnit[] = [];'); // the end is a field again
  });

  it('is failable: a seeded 1..n end renders as many and required', () => {
    const r = new RelationshipModel();
    r.name = 'items';
    r.target = 'Item';
    r.multiplicity = '1..n';
    const end = new M2AbstractCollection().init(r);
    expect([end.isMany, end.isOptional, end.toSource()]).toEqual([true, false, 'items: Item 1..n']);
  });
});
