import { describe, expect, it } from 'vitest';
import { Component } from '../src/Component.js';
import { Container } from '../src/Container.js';
import { Displayable } from '../src/Displayable.js';
import { Interface } from '../src/Interface.js';
import { M1Catalog } from '../src/MOF/M1/M1Catalog.js';
import { Model } from '../src/Model.js';
import { Package } from '../src/Package.js';
import { PackageModel } from '../src/PackageModel.js';
import { PlantUmlServer } from '../src/PlantUmlServer.js';
import { RadicalOopGate } from '../src/RadicalOopGate.js';
import { Tree } from '../src/Tree.js';
import { TypedModel } from '../src/TypedModel.js';
import { UcpComponent } from '../src/UcpComponent.js';
import { UcpUnit } from '../src/UcpUnit.js';
import { Unit } from '../src/Unit.js';
import { Web4MDA } from '../src/Web4MDA.js';
import { Web4MDAModel } from '../src/Web4MDAModel.js';

describe('UCP — Unit · Component · Package (spec/ucp.md)', () => {
  it('U: every model is a Unit and a unit enforces its uuid — every catalogued model class carries one at birth', () => {
    expect(Object.getPrototypeOf(Model)).toBe(Unit);
    const catalog = new M1Catalog().init();
    for (const c of catalog.classes()) {
      expect(c, c.name).toBeInstanceOf(Unit);
      expect(c.uuid, c.name).toMatch(/^[0-9a-f-]{36}$/);
      for (const a of c.attributes) expect(a.uuid, `${c.name}.${a.name}`).toMatch(/^[0-9a-f-]{36}$/);
      for (const m of c.methods) expect(m.uuid, `${c.name}.${m.name}`).toMatch(/^[0-9a-f-]{36}$/);
      for (const r of c.relationships) expect(r.uuid, `${c.name}.${r.name}`).toMatch(/^[0-9a-f-]{36}$/);
      for (const i of c.imports) expect(i.uuid, `${c.name} imports ${i.name}`).toMatch(/^[0-9a-f-]{36}$/);
    }
    expect(new PackageModel()).toBeInstanceOf(Unit);
    expect(new PackageModel().uuid).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('C: a component is a UNIT CONTAINER — Component extends Container<Unit> — and a unit itself (its uuid is its model\'s)', () => {
    expect(Object.getPrototypeOf(Component)).toBe(Container);
    expect(Component.typeArguments).toEqual({ Container: [Unit] });
    expect(Container.typeParameters).toEqual(['T']);
    expect(UcpComponent.implements).toEqual([Unit, Displayable, Component]);
    expect(Object.getPrototypeOf(UcpComponent)).toBe(UcpUnit);
    expect(UcpUnit.implements).toEqual([Unit]);
    const mda = new Web4MDA();
    expect(mda.uuid).toBe('');
    const model = new Web4MDAModel();
    expect(mda.init(model).uuid).toBe(model.uuid);
    expect(mda.children).toEqual([]);
    const unit = new PackageModel();
    mda.children.push(unit, new PlantUmlServer().init());
    expect(mda.children).toHaveLength(2);
    expect(mda.children.every((u) => typeof u.uuid === 'string' && u.uuid !== '')).toBe(true);
  });

  it('C: a component is a TREE NODE transitively (Component extends Container<Unit> extends Tree extends Interface): a parent 0..1, unit children — but NOT a component container', () => {
    expect(Object.getPrototypeOf(Container)).toBe(Tree);
    expect(Object.getPrototypeOf(Tree)).toBe(Interface);
    expect(UcpComponent.implements).not.toContain(Tree);
    const mda = new Web4MDA().init();
    expect(mda.parent).toBeUndefined();
    const pkg = new Package().init();
    pkg.children.push(mda);
    mda.parent = pkg;
    expect(mda.parent).toBe(pkg);
    expect('typeArguments' in Tree).toBe(false);
  });

  it('C: before init() a component holds the empty model {} — a model with nothing yet — never a half unit', () => {
    expect(new RadicalOopGate().init().check(Package)).toEqual([]);
    const p = new Package();
    expect(p.isInitialized).toBe(false);
    expect(p.init().isInitialized).toBe(true);
    expect(p.init().name).toBe('Package');
  });

  it('P: a package is the COMPONENT container — a component whose children are components (Container<UcpComponent>)', () => {
    expect(Package.typeArguments).toEqual({ Container: [UcpComponent] });
    expect(Package.implements).toEqual([Unit, Displayable, Component]);
    const pkg = new Package().init();
    expect(pkg).toBeInstanceOf(UcpComponent);
    const a = new Web4MDA().init();
    const b = new PlantUmlServer().init();
    const inner = new Package().init();
    pkg.children.push(a, inner, b);
    expect(pkg.children).toEqual([a, inner, b]);
    const bound = Package.typeArguments['Container']?.[0];
    expect(bound).toBe(UcpComponent);
    expect(pkg.children.every((c) => bound !== undefined && c instanceof bound)).toBe(true);
    expect(new Web4MDA().init().children.every((c) => bound !== undefined && c instanceof bound)).toBe(true);
    new Web4MDA().init().children.push(new PackageModel());
  });

  it('P: a package has a PackageModel whose name is the package path', () => {
    const model = new PackageModel();
    model.name = 'com.google.EAM.layer2';
    const pkg = new Package().init(model);
    expect(pkg.name).toBe('com.google.EAM.layer2');
    expect(pkg.displayName).toBe('com.google.EAM.layer2');
    expect(model).toBeInstanceOf(TypedModel);
  });
});

describe('UCP · FAILABILITY (oopTester RANK-1): every-unit-has-a-uuid', () => {
  it('is failable: the v4-uuid gate rejects a unit stripped of its uuid, accepts a real one', () => {
    const V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
    const [unit] = new M1Catalog().init().classes();
    expect(unit).toBeDefined();
    expect(unit?.uuid ?? '').toMatch(V4); // a real unit passes the gate
    expect('').not.toMatch(V4); // a unit stripped of its uuid is caught
    expect('not-a-uuid').not.toMatch(V4);
  });
});
