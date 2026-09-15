import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { RelationshipModel } from '../../../src/RelationshipModel.js';
import { M1Catalog } from '../../../src/MOF/M1/M1Catalog.js';
import { M2AbstractCollection } from '../../../src/MOF/M2/M2AbstractCollection.js';
import { M2AbstractRelationship } from '../../../src/MOF/M2/M2AbstractRelationship.js';
import { M2ES2020Class } from '../../../src/MOF/M2/M2ES2020Class.js';
import { M2MermaidClass } from '../../../src/MOF/M2/M2MermaidClass.js';
import { M2PlantUmlClass } from '../../../src/MOF/M2/M2PlantUmlClass.js';
import { M2ThinglishClass } from '../../../src/MOF/M2/M2ThinglishClass.js';
import { M2TypescriptClass } from '../../../src/MOF/M2/M2TypescriptClass.js';
import { M3Relationship } from '../../../src/MOF/M3/M3Relationship.js';
import { RadicalOopGate } from '../../../src/RadicalOopGate.js';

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
      expect(ctor.create(), ctor.name).toBeInstanceOf(ctor);
      expect(ctor.create().isInitialized, ctor.name).toBe(true);
    }
    expect(M2AbstractCollection.create()).toBeInstanceOf(M2AbstractRelationship);
    expect(new M3Relationship().init().instantiate(M2AbstractCollection)).toBeInstanceOf(M2AbstractCollection);
  });

  it('a relationship is 0..1 by default (one other thing, or none); a collection is 0..n (many)', () => {
    const one = M2AbstractRelationship.create();
    const many = M2AbstractCollection.create();
    expect([one.multiplicity, one.isMany, one.isOptional]).toEqual(['0..1', false, true]);
    expect([many.multiplicity, many.isMany, many.isOptional]).toEqual(['0..n', true, true]);
    const exactlyOne = new RelationshipModel();
    exactlyOne.multiplicity = '1';
    expect([M2AbstractRelationship.create(exactlyOne).isMany, M2AbstractRelationship.create(exactlyOne).isOptional]).toEqual([false, false]);
    const atLeastOne = new RelationshipModel();
    atLeastOne.multiplicity = '1..n';
    expect([M2AbstractCollection.create(atLeastOne).isMany, M2AbstractCollection.create(atLeastOne).isOptional]).toEqual([true, false]);
  });

  it('the tree: parent is a relationship 0..1, children a collection 0..n — same uuid as their models, language-independent facts', () => {
    const ends = new TreeEnds().init();
    const parent = M2AbstractRelationship.create(ends.parent);
    const children = M2AbstractCollection.create(ends.children);
    expect([parent.name, parent.source, parent.target, parent.kind, parent.multiplicity]).toEqual(['parent', 'Tree', 'Tree', 'containedBy', '0..1']);
    expect([children.name, children.source, children.target, children.kind, children.multiplicity]).toEqual(['children', 'Tree', 'Tree', 'contains', '0..n']);
    expect([parent.uuid, children.uuid]).toEqual([ends.parent.uuid, ends.children.uuid]);
    expect([parent.toSource(), children.toSource()]).toEqual(['parent: Tree 0..1', 'children: Tree 0..n']);
  });

  it('src/Tree.ts is the fundamental tree interface, modelled by its two relationship ends and reproduced from them', () => {
    const tree = new M1Catalog().init().treeClass();
    expect(tree.isInterface).toBe(true);
    expect(tree.methods).toEqual([]);
    expect(tree.relationships.map((r) => [r.name, r.target, r.multiplicity, r.kind])).toEqual([
      ['parent', 'Tree', '0..1', 'containedBy'],
      ['children', 'Tree', '0..n', 'contains'],
    ]);
    const ts = M2TypescriptClass.create().create(tree).toSource();
    expect(ts).toContain('export abstract class Tree extends Interface {');
    expect(ts).toContain('  abstract get parent(): Tree | undefined;');
    expect(ts).toContain('  abstract get children(): Tree[];');
    const onDisk = readFileSync('src/Tree.ts', 'utf8');
    expect(onDisk).toContain('  abstract get parent(): Tree | undefined;');
    expect(onDisk).toContain('  abstract get children(): Tree[];');
  });

  it('every language renders a relationship end its own way; the same two ends, five renderings', () => {
    const tree = new M1Catalog().init().treeClass();
    const rendered = {
      es2020: M2ES2020Class.create().create(tree).toSource(),
      thinglish: M2ThinglishClass.create().create(tree).toSource(),
      plantuml: M2PlantUmlClass.create().create(tree).toSource(),
      mermaid: M2MermaidClass.create().create(tree).toSource(),
    };
    expect(rendered.es2020).not.toContain('parent');
    expect(rendered.thinglish).toContain("  get parent() {\n    throw new Error('Tree.parent: interface member');\n  }");
    expect(rendered.thinglish).toContain("  get children() {\n    throw new Error('Tree.children: interface member');\n  }");
    expect(rendered.plantuml).toContain('  +parent: Tree [0..1]');
    expect(rendered.plantuml).toContain('  +children: Tree [0..n]');
    expect(rendered.mermaid).toContain('    +Tree parent');
    expect(rendered.mermaid).toContain('    +List~Tree~ children');
  });

  it('in a CLASS (not an interface) an end is a field: parent = undefined, children = []', () => {
    const c = new M1Catalog().init().treeClass();
    c.isInterface = false;
    c.isAbstract = false;
    c.name = 'Node';
    c.superclass = '';
    c.imports = [];
    expect(M2TypescriptClass.create().create(c).toSource()).toContain('  parent: Tree | undefined = undefined;\n  children: Tree[] = [];');
    expect(M2ES2020Class.create().create(c).toSource()).toContain('  parent = undefined;\n  children = [];');
  });

  it('is failable: a seeded 1..n end renders as many and required', () => {
    const r = new RelationshipModel();
    r.name = 'items';
    r.target = 'Item';
    r.multiplicity = '1..n';
    const end = M2AbstractCollection.create(r);
    expect([end.isMany, end.isOptional, end.toSource()]).toEqual([true, false, 'items: Item 1..n']);
  });
});
