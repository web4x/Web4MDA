import { describe, expect, it } from 'vitest';
import { Component } from '../src/Component.js';
import { Displayable } from '../src/Displayable.js';
import { M1Catalog } from '../src/MOF/M1/M1Catalog.js';
import { Model } from '../src/Model.js';
import { Package } from '../src/Package.js';
import { PackageModel } from '../src/PackageModel.js';
import { PlantUmlServer } from '../src/PlantUmlServer.js';
import { RadicalOopGate } from '../src/RadicalOopGate.js';
import { Tree } from '../src/Tree.js';
import { TypedModel } from '../src/TypedModel.js';
import { UcpComponent } from '../src/UcpComponent.js';
import { Unit } from '../src/Unit.js';
import { Web4MDA } from '../src/Web4MDA.js';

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

  it('C: a component implements Displayable, Component and Tree — a node with a parent 0..1 and children 0..n', () => {
    expect(UcpComponent.implements).toEqual([Displayable, Component, Tree]);
    const mda = new Web4MDA().init();
    expect(mda.parent).toBeUndefined();
    expect(mda.children).toEqual([]);
    const server = new PlantUmlServer().init();
    mda.children.push(server);
    server.parent = mda;
    expect(server.parent).toBe(mda);
    expect(mda.children).toEqual([server]);
  });

  it('C: before init() a component holds the empty model {} — a model with nothing yet — never a half unit', () => {
    expect(new RadicalOopGate().init().check(Package)).toEqual([]);
    const p = new Package();
    expect(p.isInitialized).toBe(false);
    expect(p.init().isInitialized).toBe(true);
    expect(p.init().name).toBe('Package');
  });

  it('P: a package is a component composed of components — its components are its children that are components', () => {
    const pkg = new Package().init();
    expect(pkg).toBeInstanceOf(UcpComponent);
    expect(Package.implements).toEqual([Displayable, Component, Tree]);
    const a = new Web4MDA().init();
    const b = new PlantUmlServer().init();
    class Leaf extends Tree {
      get parent(): Tree | undefined {
        return undefined;
      }
      get children(): Tree[] {
        return [];
      }
    }
    pkg.children.push(a, new Leaf(), b);
    expect(pkg.components).toEqual([a, b]);
    expect(pkg.children).toHaveLength(3);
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
