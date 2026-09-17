import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../../../src/ClassModel.js';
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

  it('src/Tree.ts is the fundamental tree node (parent 0..1, extends Interface); Container<T> extends Tree adds children 0..n — reproduced from them', () => {
    const catalog = new M1Catalog().init();
    const container = catalog.containerClass();
    const tree = catalog.treeClass();
    expect([container.isInterface, tree.isInterface]).toEqual([true, true]);
    expect([container.methods, tree.methods]).toEqual([[], []]);
    expect(container.typeParameters).toEqual(['T']);
    const ends = (c: ClassModel): RelationshipModel[] => c.relationships.filter((r) => r.kind === 'contains' || r.kind === 'containedBy');
    expect(ends(container).map((r) => [r.name, r.target, r.multiplicity, r.kind])).toEqual([['children', 'T', '0..n', 'contains']]);
    expect(tree.typeArguments).toEqual({});
    expect(tree.superclass).toBe('Interface');
    expect(container.superclass).toBe('Tree');
    expect(ends(tree).map((r) => [r.name, r.target, r.multiplicity, r.kind])).toEqual([['parent', 'Tree', '0..1', 'containedBy']]);
    expect(tree.relationships.filter((r) => r.kind === 'generalization').map((r) => r.target)).toEqual(['Interface']);
    expect(container.relationships.filter((r) => r.kind === 'generalization').map((r) => r.target)).toEqual(['Tree']);
    const ts = M2TypescriptClass.create();
    expect(ts.create(container).toSource()).toContain('export abstract class Container<T> extends Tree {');
    expect(ts.create(container).toSource()).toContain('  abstract get children(): T[];');
    expect(ts.create(tree).toSource()).toContain('export abstract class Tree extends Interface {');
    expect(ts.create(tree).toSource()).toContain('  abstract get parent(): Tree | undefined;');
    expect(readFileSync('src/Tree.ts', 'utf8')).toContain('  abstract get parent(): Tree | undefined;');
    expect(readFileSync('src/Container.ts', 'utf8')).toContain('  abstract get children(): T[];');
  });

  it('every language renders a relationship end its own way; the same two ends, five renderings', () => {
    const catalog = new M1Catalog().init();
    const render = (language: M2ES2020Class): string => language.create(catalog.treeClass()).toSource() + language.create(catalog.containerClass()).toSource();
    const rendered = {
      es2020: render(M2ES2020Class.create()),
      thinglish: render(M2ThinglishClass.create()),
      plantuml: render(M2PlantUmlClass.create()),
      mermaid: render(M2MermaidClass.create()),
    };
    expect(rendered.es2020).not.toContain('parent');
    expect(rendered.es2020).toContain('export class Container extends Tree {');
    expect(rendered.thinglish).toContain("  get parent() {\n    throw new Error('Tree.parent: interface member');\n  }");
    expect(rendered.thinglish).toContain("  get children() {\n    throw new Error('Container.children: interface member');\n  }");
    expect(rendered.plantuml).toContain('  +parent: Tree [0..1]');
    expect(rendered.plantuml).toContain('  +children: T [0..n]');
    expect(rendered.plantuml).toContain('interface Container<T> extends Tree {');
    expect(rendered.mermaid).toContain('    +Tree parent');
    expect(rendered.mermaid).toContain('    +List~T~ children');
    expect(rendered.mermaid).toContain('  class Container~T~ {');
  });

  it('in a CLASS (not an interface) an end is a field: parent = undefined, children = []; a redefined end is `override`', () => {
    const catalog = new M1Catalog().init();
    const c = catalog.treeClass();
    c.isInterface = false;
    c.isAbstract = false;
    c.name = 'Node';
    c.relationships = c.relationships.filter((r) => r.kind !== 'generalization');
    c.imports = [];
    c.typeArguments = {};
    c.relationships.push(...catalog.containerClass().relationships.filter((r) => r.kind === 'contains'));
    expect(M2TypescriptClass.create().create(c).toSource()).toContain('  parent: Tree | undefined = undefined;\n  children: T[] = [];');
    expect(M2ES2020Class.create().create(c).toSource()).toContain('  parent = undefined;\n  children = [];');
    const pkg = catalog.packageClass();
    expect(pkg.relationships.filter((r) => r.kind === 'contains').map((r) => [r.name, r.target, r.redefines])).toEqual([['children', 'UcpComponent', '']]);
    expect(M2TypescriptClass.create().create(pkg).toSource()).toContain('  children: UcpComponent[] = [];');
    const redefined = pkg.relationships.find((r) => r.kind === 'contains');
    if (redefined !== undefined) redefined.redefines = 'children';
    expect(M2TypescriptClass.create().create(pkg).toSource()).toContain('  override children: UcpComponent[] = [];');
    expect(M2ES2020Class.create().create(pkg).toSource()).toContain('  children = [];');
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
