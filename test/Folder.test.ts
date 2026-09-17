import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { Component } from '../src/Component.js';
import { Container } from '../src/Container.js';
import { Displayable } from '../src/Displayable.js';
import { File } from '../src/File.js';
import { FileModel } from '../src/FileModel.js';
import { Folder } from '../src/Folder.js';
import { Package } from '../src/Package.js';
import { M1Catalog } from '../src/MOF/M1/M1Catalog.js';
import { M2ThinglishClass } from '../src/MOF/M2/M2ThinglishClass.js';
import { RadicalOopGate } from '../src/RadicalOopGate.js';
import { RelationshipModel } from '../src/RelationshipModel.js';
import { Tree } from '../src/Tree.js';
import { UcpComponent } from '../src/UcpComponent.js';
import { UcpUnit } from '../src/UcpUnit.js';
import { Unit } from '../src/Unit.js';

/** A seed: a realization relationship to `target` (the hierarchy is modelled — so it is seeded as a relationship). */
const realization = (target: string): RelationshipModel => {
  const r = new RelationshipModel();
  r.kind = 'realization';
  r.target = target;
  r.multiplicity = '1';
  return r;
};

const generalization = (target: string): RelationshipModel => {
  const r = new RelationshipModel();
  r.kind = 'generalization';
  r.target = target;
  r.multiplicity = '1';
  return r;
};

describe('File + Folder, the Thinglish way (Tron): a File implements Unit; a Folder extends File and implements Container', () => {
  it('File is a COMPLETE component (Tron): a UcpComponent — Unit + Displayable + Component (a tree node with a parent) — but NOT a container', () => {
    expect(new RadicalOopGate().init().check(File)).toEqual([]);
    expect(Object.getPrototypeOf(File)).toBe(UcpComponent);
    expect(File.implements).toEqual([Unit, Displayable, Component]);
    expect(File.implements).not.toContain(Container);
    expect(new File()).toBeInstanceOf(UcpComponent);
    expect(new File()).toBeInstanceOf(UcpUnit);
    const f = new File();
    expect(f.uuid).toBe('');
    const model = new FileModel();
    model.name = 'oo';
    model.path = '/root/oosh/oo';
    expect(f.init(model).uuid).toBe(model.uuid);
    expect(f.path).toBe('/root/oosh/oo');
    expect([f.name, f.displayName]).toEqual(['oo', 'oo']);
    expect('children' in f).toBe(false);
    expect('parent' in f).toBe(true);
    expect(f.parent).toBeUndefined();
  });

  it('UcpUnit is the base of every class with a model: UcpComponent extends it; implements is CUMULATIVE up the chain', () => {
    expect(Object.getPrototypeOf(UcpComponent)).toBe(UcpUnit);
    expect(UcpUnit.implements).toEqual([Unit]);
    expect(UcpComponent.implements).toEqual([Unit, Displayable, Component]);
    expect(UcpComponent.implements.slice(0, 1)).toEqual(UcpUnit.implements);
    expect(Folder.implements).toEqual([Unit, Displayable, Component, Container]);
    expect(Folder.implements.slice(0, 3)).toEqual(File.implements);
  });

  it('Folder extends File and ADDS Container<File> — a complete component that contains: children are Files, sub-folders are children because a Folder IS a File', () => {
    expect(new RadicalOopGate().init().check(Folder)).toEqual([]);
    expect(Object.getPrototypeOf(Folder)).toBe(File);
    expect(Folder.typeArguments).toEqual({ Container: [File] });
    expect(Object.getPrototypeOf(Container)).toBe(Tree);
    const root = new Folder().init();
    const readme = new File().init();
    const sub = new Folder().init();
    root.children.push(readme, sub);
    sub.parent = root;
    expect(root.parent).toBeUndefined();
    expect(root.children).toEqual([readme, sub]);
    expect(sub.parent).toBe(root);
    expect(root.children.every((c) => c instanceof File)).toBe(true);
    expect(root.children.filter((c) => c instanceof Folder)).toEqual([sub]);
    readme.parent = root;
    expect(readme.parent).toBe(root);
    expect('children' in readme).toBe(false);
    const bound = Folder.typeArguments['Container']?.[0];
    expect(root.children.every((c) => bound !== undefined && c instanceof bound)).toBe(true);
    expect(new Folder()).toBeInstanceOf(UcpUnit);
    expect(new Folder()).toBeInstanceOf(UcpComponent);
  });

  it('the catalog gate for cumulative implements: every class that declares interfaces and has a superclass has an implementing ancestor (so super.implements exists)', () => {
    const catalog = new M1Catalog().init();
    const models = catalog.classes();
    const declares = (name: string): boolean => {
      const m = models.find((c) => c.name === name);
      if (m === undefined) return false;
      return m.interfaces.length > 0 || (m.superclass !== '' && declares(m.superclass.replace(/<.*>$/, '')));
    };
    for (const c of models.filter((c) => c.interfaces.length > 0 && c.superclass !== '')) expect(declares(c.superclass.replace(/<.*>$/, '')), `${c.name} extends ${c.superclass}`).toBe(true);
    expect(models.filter((c) => c.interfaces.length > 0).map((c) => c.name)).toEqual(['UcpUnit', 'UcpComponent', 'Folder', 'Package']);
  });

  it('generated Thinglish.js executes the same structure: Folder.implements, typeArguments, and the tree', async () => {
    const root = mkdtempSync(`${tmpdir()}/web4mda-folder-`);
    mkdirSync(`${root}/thinglish.js`, { recursive: true });
    for (const m1 of M2ThinglishClass.create().createExisting(new M1Catalog().init())) m1.save(`${root}/thinglish.js`);
    const load = async (name: string): Promise<Record<string, unknown>> => (await import(pathToFileURL(`${root}/thinglish.js/${name}.class.js`).href)) as Record<string, unknown>;
    const { Folder: FolderJs } = await load('Folder');
    const { File: FileJs } = await load('File');
    const { Unit: UnitJs } = await import(pathToFileURL(`${root}/thinglish.js/Unit.interface.js`).href);
    const { Container: ContainerJs } = await import(pathToFileURL(`${root}/thinglish.js/Container.interface.js`).href);
    const { Displayable: DisplayableJs } = await import(pathToFileURL(`${root}/thinglish.js/Displayable.interface.js`).href);
    const { Component: ComponentJs } = await import(pathToFileURL(`${root}/thinglish.js/Component.interface.js`).href);
    expect((FolderJs as { implements: unknown[] }).implements).toEqual([UnitJs, DisplayableJs, ComponentJs, ContainerJs]);
    expect((FileJs as { implements: unknown[] }).implements).toEqual([UnitJs, DisplayableJs, ComponentJs]);
    expect((FolderJs as { typeArguments: Record<string, unknown[]> }).typeArguments).toEqual({ Container: [FileJs] });
    const folder = new (FolderJs as new () => { init(): { children: unknown[]; parent: unknown } })().init();
    expect([folder.children, folder.parent]).toEqual([[], undefined]);
    rmSync(root, { recursive: true, force: true });
  });

  it('is failable: a File given a Folder model is still not a container; a seeded implements drop shows in the rendering', () => {
    const f = new File().init(new FileModel());
    expect('children' in f).toBe(false);
    const c = new M1Catalog().init().folderClass();
    c.relationships = c.relationships.filter((r) => r.kind !== 'realization'); // seed: drop the realization
    expect(M2ThinglishClass.create().create(c).toSource()).not.toContain('static get implements()');
  });
});

describe('File + Folder · FAILABILITY arms (oopTester): File is a complete component NOT a container, Folder-extends-File + Container<File>', () => {
  it('is failable: File is a COMPLETE component — seeding it back to extends UcpUnit drops it below a component (seed -> RED)', () => {
    const c = new M1Catalog().init().fileClass();
    expect(c.superclass).toBe('UcpComponent'); // ground truth: File extends UcpComponent (Unit + Displayable + Component)
    expect(M2ThinglishClass.create().create(c).toSource()).toContain('extends UcpComponent');
    c.relationships = [generalization('UcpUnit')]; // seed: File back to a bare UcpUnit
    const src = M2ThinglishClass.create().create(c).toSource();
    expect(src).toContain('extends UcpUnit'); // no longer a UcpComponent -> loses Displayable + Component -> RED
    expect(src).not.toContain('extends UcpComponent');
  });

  it('is failable: File is NOT a Container — seeding a Container realization onto File makes it wrongly implement Container (seed -> RED)', () => {
    expect(File.implements).not.toContain(Container); // ground truth: File is not a container
    const c = new M1Catalog().init().fileClass();
    const clean = M2ThinglishClass.create().create(c).toSource();
    expect(clean).not.toContain('Container'); // File's rendering names no Container
    c.relationships.push(realization('Container')); // seed: File implements Container
    const src = M2ThinglishClass.create().create(c).toSource();
    expect(src).toContain('Container'); // File wrongly implements Container -> RED (File is not a container)
    expect(src).not.toBe(clean);
  });

  it('is failable: Folder EXTENDS File — dropping the superclass removes "extends File" (seed -> RED)', () => {
    const catalog = new M1Catalog().init();
    expect(catalog.folderClass().superclass).toBe('File'); // ground truth: a Folder IS a File
    expect(M2ThinglishClass.create().create(catalog.folderClass()).toSource()).toContain('extends File');
    const c = catalog.folderClass();
    c.relationships = c.relationships.filter((r) => r.kind !== 'generalization'); // seed: drop the generalization (extends File)
    expect(M2ThinglishClass.create().create(c).toSource()).not.toContain('extends File'); // Folder no longer a File -> RED
  });

  it('is failable: Folder children are FILES — Container<File>; a wrong type binding is caught (seed -> RED)', () => {
    const catalog = new M1Catalog().init();
    expect(catalog.folderClass().typeArguments).toEqual({ Container: ['File'] }); // a folder contains Files (sub-folders are Files)
    expect(M2ThinglishClass.create().create(catalog.folderClass()).toSource()).toContain('{ Container: [File] }');
    const c = catalog.folderClass();
    c.typeArguments = { Container: ['Folder'] }; // seed: wrong binding (a folder-only tree)
    const src = M2ThinglishClass.create().create(c).toSource();
    expect(src).toContain('{ Container: [Folder] }'); // wrong binding rendered -> RED vs Container<File>
    expect(src).not.toContain('{ Container: [File] }');
  });

  it('Container is DECOUPLED from Component: Component prototype is Tree and Component has NO typeArguments', () => {
    expect(Object.getPrototypeOf(Component)).toBe(Tree);
    expect((Component as { typeArguments?: unknown }).typeArguments).toBeUndefined();
  });

  it('Package and Folder implement Container; File does not; File + Folder are UcpComponents', () => {
    expect(Package.implements).toContain(Container);
    expect(Folder.implements).toContain(Container);
    expect(File.implements).not.toContain(Container);
    expect(new File()).toBeInstanceOf(UcpComponent);
    expect(new Folder()).toBeInstanceOf(UcpComponent);
  });
});
