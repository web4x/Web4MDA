import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ClassModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ClassModel.js';
import { Component } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Component.js';
import { DefaultFile } from '../Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { Displayable } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Displayable.js';
import { File } from '../Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer3/File.js';
import { FileModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/FileModel.js';
import { Folder } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Folder.js';
import { Interface } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Interface.js';
import { M1Catalog } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Class } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Class/latest/src/ts/EAM/layer2/M1Class.js';
import { M1Graph } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.js';
import { M1Sample } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Sample/latest/src/ts/EAM/layer2/M1Sample.js';
import { M2AbstractAttribute } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2AbstractAttribute/latest/src/ts/EAM/layer2/M2AbstractAttribute.js';
import { M2AbstractRelationship } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2AbstractRelationship/latest/src/ts/EAM/layer2/M2AbstractRelationship.js';
import { M2ES2020Class } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';
import { M2ThinglishClass } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2ThinglishClass/latest/src/ts/EAM/layer2/M2ThinglishClass.js';
import { M3Class } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M3/M3Class/latest/src/ts/EAM/layer2/M3Class.js';
import { Package } from '../Components/com/ceruleanCircle/Web4MDA/Package/latest/src/ts/EAM/layer2/Package.js';
import { PackageModel } from '../Components/com/ceruleanCircle/Web4MDA/Package/latest/src/ts/EAM/layer3/PackageModel.js';
import { PlantUmlServer } from '../Components/com/ceruleanCircle/Web4MDA/PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { RadicalOopGate } from '../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { RelationshipModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/RelationshipModel.js';
import { Tree } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Tree.js';
import { UcpComponent } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpComponent.js';
import { UcpUnit } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpUnit.js';
import { Unit } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Unit.js';
import { Web4MDA } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Web4MDA.js';
import { Source } from './Source.js';

/** A seed: a realization relationship to `target`. */
const realization = (target: string): RelationshipModel => {
  const r = new RelationshipModel();
  r.kind = 'realization';
  r.target = target;
  r.multiplicity = '1';
  return r;
};

/**
 * Which catalogued classes ARE components at runtime: their compiled class has UcpComponent on its prototype chain.
 * The oracle the model-derived component set is judged against (INC-1b) — measured on the real classes, not stated.
 */
class RuntimeComponents {
  private names_: string[] = [];
  constructor() {}
  init(names: string[]): this {
    this.names_ = names;
    return this;
  }
  async names(): Promise<string[]> {
    const url = (name: string): string => pathToFileURL(new Source().init().of(name)).href;
    const { UcpComponent } = (await import(url('UcpComponent'))) as { UcpComponent: abstract new () => object };
    const found: string[] = [];
    for (const name of this.names_) {
      const ctor = ((await import(url(name))) as Record<string, unknown>)[name];
      if (typeof ctor === 'function' && ctor !== UcpComponent && ctor.prototype instanceof UcpComponent) found.push(name);
    }
    return found.sort();
  }
}

describe('File + Folder as Thinglish INTERFACES; DefaultFile / DefaultFolder as components; every UcpComponent is a Folder (Tron, design A)', () => {
  it('File and Folder are interfaces: File extends Tree (a LEAF, NOT a Unit — Tron 2026-09-30); Folder extends File and adds nothing but narrowed children + add', () => {
    expect(Object.getPrototypeOf(File)).toBe(Tree);
    expect(Object.getPrototypeOf(Folder)).toBe(File);
    expect(Object.getPrototypeOf(Unit)).toBe(Interface);
    expect(Folder.implements).toEqual([]);
    expect(Folder.typeArguments).toEqual({});
    expect(File.implements).toEqual([]);
    expect(new M1Catalog().init().interfaceClasses().map((c) => c.name)).toContain('File');
    expect(new M1Catalog().init().interfaceClasses().map((c) => c.name)).toContain('Folder');
    for (const c of new M1Catalog().init().classes().filter((m) => m.name === 'File' || m.name === 'Folder')) {
      expect(c.isInterface, c.name).toBe(true);
      expect(c.isAbstract, c.name).toBe(true);
      expect(c.attributes, c.name).toEqual([]);
      expect(c.methods.every((m) => m.isAbstract || m.isStatic), c.name).toBe(true);
    }
  });

  it('the Interface marker declares that it implements nothing and binds nothing (a root declaration, not super inspection)', () => {
    expect(Interface.implements).toEqual([]);
    expect(Interface.typeArguments).toEqual({});
    expect(UcpUnit.typeArguments).toEqual({});
    expect(Tree.implements).toEqual([]);
  });

  it('EVERY UcpComponent is a Folder (Tron: "all ucpComponents are folders holding their unit class and model files"): parent, children: File[], path', () => {
    expect(UcpComponent.implements).toEqual([Displayable, Component, Folder]); // own additions (declarative, R4)
    expect(UcpComponent.mof.implements).toEqual([Unit, Displayable, Component, Folder]); // the framework's union
    expect(UcpComponent.typeArguments).toEqual({}); // UcpUnit<M> forwards its type PARAMETER: a header fact, no runtime class to bind
    expect(UcpComponent.mof.typeArguments).toEqual({});
    const components: Array<new () => UcpComponent> = [Web4MDA, Package, DefaultFile, DefaultFolder, PlantUmlServer, RadicalOopGate, M1Catalog, M1Graph, M1Sample, M1Class, M2ES2020Class, M2AbstractAttribute, M2AbstractRelationship, M3Class];
    for (const ctor of components) {
      const implemented = (ctor as unknown as { mof: { implements: unknown[] } }).mof.implements; // the framework's union (R4)
      expect(implemented, ctor.name).toContain(Folder);
      expect(Object.getPrototypeOf(Folder), ctor.name).toBe(File); // a Folder IS a File: File comes through the interface chain, not a second listing
      const instance = new ctor();
      expect(instance.children, ctor.name).toEqual([]);
      expect(instance.parent, ctor.name).toBeUndefined();
      expect(typeof instance.path, ctor.name).toBe('string');
    }
    const root = new Web4MDA().init();
    expect(root.path).toBe(root.name); // a root's path is DERIVED: its own name (eamd-ucp rule 1), no stored path
  });

  it('DefaultFile implements File and DefaultFolder implements Folder — both UcpComponents with a FileModel; implements is a SET (no duplicate Folder)', () => {
    for (const ctor of [DefaultFile, DefaultFolder]) {
      expect(new RadicalOopGate().init().check(ctor), ctor.name).toEqual([]);
      expect(Object.getPrototypeOf(ctor), ctor.name).toBe(UcpComponent);
      expect(new ctor().init().unit, ctor.name).toBeInstanceOf(FileModel);
    }
    expect(DefaultFile.implements).toEqual([File]); // declarative: only what it adds (R4)
    expect(DefaultFolder.implements).toEqual([Folder]);
    expect(DefaultFile.mof.implements).toEqual([Unit, Displayable, Component, Folder, File]); // the framework's union
    expect(DefaultFolder.mof.implements).toEqual([Unit, Displayable, Component, Folder]);
    const model = new FileModel();
    model.name = 'oo';
    const f = new DefaultFile().init(model);
    new DefaultFolder().init({ name: 'oosh' }).add(f); // no stored path: the path is DERIVED from the parent chain (eamd-ucp rule 1)
    expect([f.uuid, f.name, f.displayName, f.path]).toEqual([model.uuid, 'oo', 'oo', 'oosh/oo']);
  });

  it('a Package is a Folder: its children are components (a component IS a UcpUnit) — the redefinition of children', () => {
    expect(Package.mof.implements).toEqual([Unit, Displayable, Component, Folder]); // Container retired: a tree IS a container
    expect(Package.typeArguments).toEqual({ UcpComponent: [PackageModel] });
    const pkg = new Package().init();
    const a = new Web4MDA().init();
    const folder = new DefaultFolder().init();
    pkg.add(a).add(folder);
    expect(pkg.children).toEqual([a, folder]);
    expect(a.parent).toBe(pkg);
    expect(pkg.children.every((c) => c instanceof UcpComponent)).toBe(true);
  });

  it('the filesystem tree: a DefaultFolder holds DefaultFiles and sub-folders in ONE children collection', () => {
    const root = new DefaultFolder().init();
    const readme = new DefaultFile().init();
    const sub = new DefaultFolder().init();
    root.add(readme).add(sub);
    expect(root.children).toEqual([readme, sub]);
    expect(sub.parent).toBe(root);
    expect(root.children.every((c) => typeof c.path === 'string')).toBe(true);
  });

  it('the catalog gate for cumulative implements/typeArguments: every declaring class with a superclass has an ancestor that declares (root Interface — UcpUnit reaches it through File → Tree)', () => {
    const catalog = new M1Catalog().init();
    const models = catalog.classes();
    const declares = (name: string): boolean => {
      const m = models.find((c) => c.name === name);
      if (m === undefined) return false;
      return m.interfaces.length > 0 || m.methods.some((x) => x.name === 'implements' && x.isStatic) || (m.superclass !== '' && declares(m.superclass.replace(/<.*>$/, '')));
    };
    for (const c of models.filter((c) => c.interfaces.length > 0 && c.superclass !== '')) expect(declares(c.superclass.replace(/<.*>$/, '')), `${c.name} extends ${c.superclass}`).toBe(true);
    expect(models.filter((c) => c.interfaces.length > 0).map((c) => c.name)).toEqual(['UcpUnit', 'UcpComponent', 'DefaultFile', 'DefaultFolder', 'BrowserFile', 'BrowserFolder']); // Folder/Package realized Container, now retired into Tree; BrowserFile/BrowserFolder realize Process (spec 12 inc 3)
  });

  it('generated Thinglish.js executes the same structure: interfaces, cumulative implements as a set, every component a Folder', async () => {
    const root = mkdtempSync(`${tmpdir()}/web4mda-folder-`);
    mkdirSync(`${root}/thinglish.js`, { recursive: true });
    for (const m1 of new M2ThinglishClass().init().createExisting(new M1Catalog().init())) await m1.save(`${root}/thinglish.js`);
    const cls = async (name: string): Promise<Record<string, unknown>> => (await import(pathToFileURL(`${root}/thinglish.js/${name}.class.js`).href)) as Record<string, unknown>;
    const iface = async (name: string): Promise<Record<string, unknown>> => (await import(pathToFileURL(`${root}/thinglish.js/${name}.interface.js`).href)) as Record<string, unknown>;
    const { Folder: FolderJs } = await iface('Folder');
    const { File: FileJs } = await iface('File');
    const { Unit: UnitJs } = await iface('Unit');
    const { Tree: TreeJs } = await iface('Tree');
    const { Displayable: DisplayableJs } = await iface('Displayable');
    const { Component: ComponentJs } = await iface('Component');
    const { DefaultFolder: DefaultFolderJs } = await cls('DefaultFolder');
    const { DefaultFile: DefaultFileJs } = await cls('DefaultFile');
    const { Web4MDA: Web4MDAJs } = await cls('Web4MDA');
    expect(Object.getPrototypeOf(FolderJs)).toBe(FileJs);
    expect((FolderJs as { implements: unknown[] }).implements).toEqual([]);
    expect(Object.getPrototypeOf(FileJs)).toBe(TreeJs); // the generated JS: a File is a Tree leaf, not a Unit
    expect((DefaultFolderJs as { implements: unknown[] }).implements).toEqual([FolderJs]);
    expect((DefaultFolderJs as { mof: { implements: unknown[] } }).mof.implements).toEqual([UnitJs, DisplayableJs, ComponentJs, FolderJs]);
    expect((DefaultFileJs as { mof: { implements: unknown[] } }).mof.implements).toEqual([UnitJs, DisplayableJs, ComponentJs, FolderJs, FileJs]);
    expect((Web4MDAJs as { mof: { implements: unknown[] } }).mof.implements).toContain(FolderJs);
    const folder = new (DefaultFolderJs as new () => { init(): { children: unknown[]; parent: unknown; path: string; name: string } })().init();
    expect([folder.children, folder.parent, folder.path]).toEqual([[], undefined, folder.name]); // the generated JS derives the path too
    rmSync(root, { recursive: true, force: true });
  });

  it('is failable: dropping the Folder realization from UcpComponent removes Folder from the rendered implements; a seeded extra realization appears', () => {
    const catalog = new M1Catalog().init();
    const ucp = catalog.ucpComponentClass();
    ucp.relationships = ucp.relationships.filter((r) => !(r.kind === 'realization' && r.target === 'Folder'));
    const src = new M2ThinglishClass().init().create(ucp).toSource();
    expect(src).toContain('return [Displayable, Component];');
    expect(src).not.toMatch(/super\.implements, [^\]]*Folder/);
    const file = catalog.fileClass();
    file.relationships.push(realization('Displayable'));
    expect(new M2ThinglishClass().init().create(file).toSource()).toContain('Displayable');
  });
});

describe('File/Folder-as-interfaces · re-gate FAILABILITY arms (oopTester, design A)', () => {
  it('is failable: File is a Thinglish INTERFACE — seeding its model to a concrete class flips its file kind (seed -> RED)', () => {
    const c = new M1Catalog().init().fileClass();
    expect(c.isInterface).toBe(true); // File is a Thinglish interface
    expect(new M2ThinglishClass().init().extensionOf(c)).toBe('interface.js');
    c.isInterface = false; // seed: File as a concrete class
    expect(new M2ThinglishClass().init().extensionOf(c)).toBe('class.js'); // wrong kind -> RED
  });

  it('is failable: DefaultFile implements File / DefaultFolder implements Folder — dropping the realization changes the rendering (seed -> RED)', () => {
    expect(DefaultFile.implements).toContain(File); // runtime ground truth
    expect(DefaultFolder.mof.implements).toContain(Folder);
    const drop = (model: ClassModel, target: string): string => {
      const good = new M2ThinglishClass().init().create(model).toSource();
      model.relationships = model.relationships.filter((r) => !(r.kind === 'realization' && r.target === target));
      return good;
    };
    const fileModel = new M1Catalog().init().defaultFileClass();
    const fileGood = drop(fileModel, 'File');
    expect(new M2ThinglishClass().init().create(fileModel).toSource(), 'DefaultFile').not.toBe(fileGood); // drop File realization -> RED
    const folderModel = new M1Catalog().init().defaultFolderClass();
    const folderGood = drop(folderModel, 'Folder');
    expect(new M2ThinglishClass().init().create(folderModel).toSource(), 'DefaultFolder').not.toBe(folderGood); // drop Folder realization -> RED
  });

  it('EVERY component is a Folder — DERIVED from the catalog (drift-proof, not a hand list): all descend from UcpComponent, which carries the Folder realization', async () => {
    const catalog = new M1Catalog().init();
    const models = catalog.classes();
    const descendsUcp = (name: string): boolean => {
      const m = models.find((c) => c.name === name);
      if (m === undefined || m.superclass === '') return false;
      const sup = m.superclass.replace(/<.*>$/, '');
      return sup === 'UcpComponent' || descendsUcp(sup);
    };
    const components = models.filter((c) => descendsUcp(c.name));
    // INC-1b: the model-derived set is judged against the RUNTIME classes (prototype chain), never a pinned list
    const runtime = await new RuntimeComponents().init(models.map((c) => c.name)).names();
    expect(components.map((c) => c.name).sort()).toEqual(runtime);
    expect(runtime.length).toBeGreaterThan(0);
    expect(components.slice(1).map((c) => c.name).sort(), 'FAILABLE: a derivation that drops one component').not.toEqual(runtime);
    expect(catalog.ucpComponentClass().relationships.some((r) => r.kind === 'realization' && r.target === 'Folder')).toBe(true);
  });

  it('is failable: Package is a Folder THROUGH UcpComponent — dropping its generalization changes the rendering (seed -> RED)', () => {
    expect(Package.mof.implements).toContain(Folder); // runtime ground truth (union)
    const c = new M1Catalog().init().packageClass();
    const good = new M2ThinglishClass().init().create(c).toSource();
    c.relationships = c.relationships.filter((r) => r.kind !== 'generalization');
    expect(new M2ThinglishClass().init().create(c).toSource()).not.toBe(good); // -> RED
  });
});
