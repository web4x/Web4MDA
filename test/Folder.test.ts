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
import { M1Catalog } from '../src/MOF/M1/M1Catalog.js';
import { M2ThinglishClass } from '../src/MOF/M2/M2ThinglishClass.js';
import { RadicalOopGate } from '../src/RadicalOopGate.js';
import { Tree } from '../src/Tree.js';
import { UcpComponent } from '../src/UcpComponent.js';
import { UcpUnit } from '../src/UcpUnit.js';
import { Unit } from '../src/Unit.js';

describe('File + Folder, the Thinglish way (Tron): a File implements Unit; a Folder extends File and implements Container', () => {
  it('U: File is a UcpUnit — model + uuid, implements exactly [Unit]; NOT a component, NOT a container, NOT a tree node', () => {
    expect(new RadicalOopGate().init().check(File)).toEqual([]);
    expect(Object.getPrototypeOf(File)).toBe(UcpUnit);
    expect(File.implements).toEqual([Unit]);
    expect(File.implements).not.toContain(Container);
    expect(File.implements).not.toContain(Component);
    expect(File.prototype).not.toBeInstanceOf(UcpComponent);
    const f = new File();
    expect(f.uuid).toBe('');
    const model = new FileModel();
    model.name = 'oo';
    model.path = '/root/oosh/oo';
    expect(f.init(model).uuid).toBe(model.uuid);
    expect(f.path).toBe('/root/oosh/oo');
    expect('children' in f).toBe(false);
    expect('parent' in f).toBe(false);
  });

  it('UcpUnit is the base of every class with a model: UcpComponent extends it; implements is CUMULATIVE up the chain', () => {
    expect(Object.getPrototypeOf(UcpComponent)).toBe(UcpUnit);
    expect(UcpUnit.implements).toEqual([Unit]);
    expect(UcpComponent.implements).toEqual([Unit, Displayable, Component]);
    expect(UcpComponent.implements.slice(0, 1)).toEqual(UcpUnit.implements);
    expect(Folder.implements).toEqual([Unit, Container]);
    expect(Folder.implements.slice(0, 1)).toEqual(File.implements);
  });

  it('C: Folder extends File and implements Container<Folder> — a tree node (parent 0..1) whose children are Folders: the directory tree (Tron: folders contain folders and are files)', () => {
    expect(new RadicalOopGate().init().check(Folder)).toEqual([]);
    expect(Object.getPrototypeOf(Folder)).toBe(File);
    expect(Folder.typeArguments).toEqual({ Container: [Folder] });
    expect(Object.getPrototypeOf(Container)).toBe(Tree);
    const root = new Folder().init();
    const sub = new Folder().init();
    const deeper = new Folder().init();
    root.children.push(sub);
    sub.parent = root;
    sub.children.push(deeper);
    deeper.parent = sub;
    expect(root.parent).toBeUndefined();
    expect(root.children).toEqual([sub]);
    expect(deeper.parent?.parent).toBe(root);
    expect(root.children.every((c) => c instanceof Folder && c instanceof File)).toBe(true);
    const bound = Folder.typeArguments['Container']?.[0];
    expect(root.children.every((c) => bound !== undefined && c instanceof bound)).toBe(true);
    expect(new Folder()).toBeInstanceOf(UcpUnit);
    expect(new Folder()).not.toBeInstanceOf(UcpComponent);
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
    expect(models.filter((c) => c.interfaces.length > 0).map((c) => c.name)).toEqual(['UcpUnit', 'UcpComponent', 'Folder']);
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
    expect((FolderJs as { implements: unknown[] }).implements).toEqual([UnitJs, ContainerJs]);
    expect((FileJs as { implements: unknown[] }).implements).toEqual([UnitJs]);
    expect((FolderJs as { typeArguments: Record<string, unknown[]> }).typeArguments).toEqual({ Container: [FolderJs] });
    const folder = new (FolderJs as new () => { init(): { children: unknown[]; parent: unknown } })().init();
    expect([folder.children, folder.parent]).toEqual([[], undefined]);
    rmSync(root, { recursive: true, force: true });
  });

  it('is failable: a File given a Folder model is still not a container; a seeded implements drop shows in the rendering', () => {
    const f = new File().init(new FileModel());
    expect('children' in f).toBe(false);
    const c = new M1Catalog().init().folderClass();
    c.interfaces = [];
    expect(M2ThinglishClass.create().create(c).toSource()).not.toContain('static get implements()');
  });
});

describe('File + Folder · FAILABILITY arms (oopTester): File-implements-Unit-only, Folder-extends-File + Container<Folder>', () => {
  it('is failable: File implements Unit ONLY — a seeded interface on File grows its implements (seed -> RED)', () => {
    const c = new M1Catalog().init().fileClass();
    expect(c.interfaces).toEqual([]); // File declares no interfaces; its [Unit] is inherited from UcpUnit
    expect(M2ThinglishClass.create().create(c).toSource()).not.toContain('static get implements()'); // File emits no own getter
    c.interfaces = ['Displayable']; // seed: File wrongly declares an interface
    const src = M2ThinglishClass.create().create(c).toSource();
    expect(src).toContain('static get implements()'); // now a cumulative getter appears
    expect(src).toContain('Displayable'); // File.implements would be [Unit, Displayable] not [Unit] -> RED
  });

  it('is failable: Folder EXTENDS File — dropping the superclass removes "extends File" (seed -> RED)', () => {
    const catalog = new M1Catalog().init();
    expect(catalog.folderClass().superclass).toBe('File'); // ground truth: a Folder IS a File
    expect(M2ThinglishClass.create().create(catalog.folderClass()).toSource()).toContain('extends File');
    const c = catalog.folderClass();
    c.superclass = ''; // seed: drop extends File
    expect(M2ThinglishClass.create().create(c).toSource()).not.toContain('extends File'); // Folder no longer a File -> RED
  });

  it('is failable: Folder children are FOLDERS — Container<Folder>; a wrong type binding is caught (seed -> RED)', () => {
    const catalog = new M1Catalog().init();
    expect(catalog.folderClass().typeArguments).toEqual({ Container: ['Folder'] }); // folders contain folders
    expect(M2ThinglishClass.create().create(catalog.folderClass()).toSource()).toContain('{ Container: [Folder] }');
    const c = catalog.folderClass();
    c.typeArguments = { Container: ['File'] }; // seed: wrong binding (folders would contain Files)
    const src = M2ThinglishClass.create().create(c).toSource();
    expect(src).toContain('{ Container: [File] }'); // wrong binding rendered -> RED vs Container<Folder>
    expect(src).not.toContain('{ Container: [Folder] }');
  });
});
