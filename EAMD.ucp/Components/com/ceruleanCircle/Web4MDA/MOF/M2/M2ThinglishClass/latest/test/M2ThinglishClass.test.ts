// vitest-solo: spawns npm/node/tsc/tsx child processes — a CPU contention source AND victim (oopTester timeout-class-c41c2a8)
import { Child } from '../../../../../latest/test/Child.js';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2ES2020Class } from '../../../M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';
import { M2ThinglishClass } from '../src/ts/EAM/layer2/M2ThinglishClass.js';
import { M2ThinglishTypescriptClass } from '../../../M2ThinglishTypescriptClass/latest/src/ts/EAM/layer2/M2ThinglishTypescriptClass.js';
import { M2TypescriptClass } from '../../../M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { RelationshipModel } from '../../../../../latest/src/ts/EAM/layer3/RelationshipModel.js';
import { Source } from '../../../../../latest/test/Source.js';
import { Scratch } from '../../../../../latest/test/Scratch.js';

/** The generated Thinglish of this repository, both dialects, in a scratch root. */
class Generated {
  private root = '';
  constructor() {}
  async init(): Promise<this> {
    this.root = new Scratch().at(import.meta.url).fixture('web4mda-thinglish');
    const catalog = new M1Catalog().init();
    for (const language of [new M2ThinglishTypescriptClass().init(), new M2ThinglishClass().init()]) {
      mkdirSync(`${this.root}/${language.directory}`, { recursive: true });
      const placed = catalog.placedModel(); // the ONE placed MOF unit (design (a)): the flat tree holds it like any class its importers need
      writeFileSync(`${this.root}/${language.directory}/${placed.name}.${language.extensionOf(placed)}`, await catalog.placedSource(language));
      for (const m1 of language.createExisting(catalog)) writeFileSync(`${this.root}/${language.directory}/${m1.name}.${m1.extension}`, m1.toSource()); // save() is async now; this sync helper writes the rendered source itself
    }
    return this;
  }
  get dir(): string {
    return this.root;
  }
  js(name: string): string {
    return `${this.root}/thinglish.js/${name}.${this.kind(name)}.js`;
  }
  ts(name: string): string {
    return `${this.root}/thinglish.ts/${name}.${this.kind(name)}.ts`;
  }
  async load(name: string): Promise<Record<string, unknown>> {
    return (await import(pathToFileURL(this.js(name)).href)) as Record<string, unknown>;
  }
  drop(): void {
    rmSync(this.root, { recursive: true, force: true });
  }
  private kind(name: string): string {
    return new M1Catalog().init().interfaceClasses().some((c) => c.name === name) ? 'interface' : 'class';
  }
}

describe('Thinglish — JavaScript extended by convention (spec/thinglish.md): thinglish.js and thinglish.ts', () => {
  const gen = new Generated();
  beforeAll(async () => {
    await gen.init();
  });
  afterAll(() => gen.drop());

  it('both dialects have the §3 shape, create themselves through M3, and file one type per file by kind', () => {
    for (const ctor of [M2ThinglishClass, M2ThinglishTypescriptClass]) expect(new RadicalOopGate().init().check(ctor), ctor.name).toEqual([]);
    const js = new M2ThinglishClass().init();
    const ts = new M2ThinglishTypescriptClass().init();
    expect(js).toBeInstanceOf(M2ES2020Class);
    expect(ts).toBeInstanceOf(M2TypescriptClass);
    expect([js.language, ts.language]).toEqual(['Thinglish', 'Thinglish']);
    expect([js.directory, ts.directory]).toEqual(['thinglish.js', 'thinglish.ts']);
    const catalog = new M1Catalog().init();
    expect([js.extensionOf(catalog.classNamed('Displayable')), js.extensionOf(catalog.classNamed('Web4MDA'))]).toEqual(['interface.js', 'class.js']);
    expect([ts.extensionOf(catalog.classNamed('Displayable')), ts.extensionOf(catalog.classNamed('Web4MDA'))]).toEqual(['interface.ts', 'class.ts']);
    expect(catalog.interfaceClasses().map((c) => c.name).sort()).toEqual(['Authority', 'Component', 'Displayable', 'File', 'Folder', 'Process', 'Tree', 'Unit', 'View']); // a SET: classes() order is the tree's (spec 12 rule 5); // Container retired into Tree (2026-09-30); Process = the layer-4 marker (spec 12 inc 3)
  });

  it('EVERY interface (derived from the catalog) is an abstract class extending Interface — in src/ (TypeScript), so it survives the build', () => {
    const interfaces = new M1Catalog().init().interfaceClasses().map((c) => c.name); // derived, never a hand list (gating canon)
    expect(interfaces.length).toBeGreaterThanOrEqual(7);
    for (const name of interfaces) {
      const src = readFileSync(new Source().init().of(name), 'utf8');
      expect(src, name).toMatch(new RegExp(`^export abstract class ${name}(<C extends Tree<any> = Tree<any>>)? extends (Interface|Tree|Unit|File)( implements [\\w<>, ]+)? \\{$`, 'm'));
      expect(src, name).not.toMatch(/^export interface/m);
    }
    expect(readFileSync(new Source().init().of('Interface'), 'utf8')).toContain('export abstract class Interface {');
    expect(readFileSync(new Source().init().of('UcpComponent'), 'utf8')).toContain('implements Displayable, Component, Folder {');
  });

  it('thinglish.js: interface members throw, Interface is an empty marker, imports name the kind', async () => {
    const displayable = readFileSync(gen.js('Displayable'), 'utf8');
    expect(displayable).toContain("import { Interface } from './Interface.class.js';");
    expect(displayable).toContain('export class Displayable extends Interface {');
    expect(displayable).toContain("throw new Error('Displayable.displayName: interface member');");
    expect(displayable.replace(/'[^']*'/g, "''")).not.toMatch(/\b(interface|implements|abstract)\b/);
    const { Interface } = await gen.load('Interface');
    const { Displayable } = await gen.load('Displayable');
    const marker = Interface as new () => object;
    const iface = Displayable as new () => { displayName: string };
    expect(Object.getPrototypeOf(iface)).toBe(marker);
    expect(new iface()).toBeInstanceOf(marker);
    expect(Object.getOwnPropertyNames(marker.prototype)).toEqual(['constructor']);
    expect(() => new iface().displayName).toThrow('Displayable.displayName: interface member');
    expect(readFileSync(gen.js('View'), 'utf8')).toContain('export class View extends Interface {');
  });

  it('thinglish.js: implements is a static getter of Interface classes, inherited; imports are values by kind', async () => {
    const ucp = readFileSync(gen.js('UcpComponent'), 'utf8');
    expect(ucp).toContain("import { Component } from './Component.interface.js';");
    expect(ucp).toContain("import { Displayable } from './Displayable.interface.js';");
    expect(ucp).toContain("import { ItemModel } from './ItemModel.class.js';");
    expect(ucp).not.toMatch(/from '\.\/\w+\.js'/);
    expect(ucp).toContain('  static get implements() {\n    return [Displayable, Component, Folder];\n  }');
    const { UcpComponent } = await gen.load('UcpComponent');
    const { Displayable } = await gen.load('Displayable');
    const { Component } = await gen.load('Component');
    const { Unit } = await gen.load('Unit');
    const { Interface } = await gen.load('Interface');
    const { Folder } = await gen.load('Folder');
    const implemented = (UcpComponent as { mof: { implements: unknown[] } }).mof.implements; // the framework's union
    expect(implemented).toEqual([Unit, Displayable, Component, Folder]);
    expect((UcpComponent as { implements: unknown[] }).implements).toEqual([Displayable, Component, Folder]); // declared additions only
    const reachesInterface = (ctor: unknown): boolean => ctor === Interface || (ctor !== null && reachesInterface(Object.getPrototypeOf(ctor)));
    for (const i of implemented) expect(reachesInterface(i)).toBe(true);
    expect(Object.getPrototypeOf(Component)).toBe((await gen.load('Tree'))['Tree']);
    const { Web4MDA } = await gen.load('Web4MDA');
    expect((Web4MDA as { mof: { implements: unknown[] } }).mof.implements).toEqual([Unit, Displayable, Component, Folder]); // inherited through the union; Web4MDA declares none
    expect(readFileSync(gen.js('Model'), 'utf8')).not.toContain('implements');
    const w = new (Web4MDA as new () => { init(): { describe(): string; name: string; displayName: string } })();
    expect([w.init().describe(), w.init().name, w.init().displayName]).toEqual(['Web4MDA v0.1.0', 'Web4MDA', 'Web4 MDA']);
  });

  it('thinglish.ts: the same files as .class.ts / .interface.ts, abstract members kept, implements typed and TYPE-CHECKED by tsc', () => {
    const displayable = readFileSync(gen.ts('Displayable'), 'utf8');
    expect(displayable).toContain("import { Interface } from './Interface.class.js';");
    expect(displayable).toContain('export abstract class Displayable extends Interface {');
    expect(displayable).toContain('  abstract get displayName(): string;');
    const ucp = readFileSync(gen.ts('UcpComponent'), 'utf8');
    expect(ucp).toContain('export abstract class UcpComponent<M extends Model = Model> extends UcpUnit<M> implements Displayable, Component, Folder {');
    expect(ucp).toContain('  static override get implements(): Array<typeof Interface> {\n    return [Displayable, Component, Folder];\n  }');
    expect(ucp).toContain("import { Displayable } from './Displayable.interface.js';");
    writeFileSync(`${gen.dir}/package.json`, '{ "type": "module" }');
    writeFileSync(
      `${gen.dir}/tsconfig.json`,
      JSON.stringify({
        extends: `${process.cwd()}/tsconfig.json`,
        compilerOptions: {
          rootDir: gen.dir,
          noEmit: true,
          declaration: false,
          declarationMap: false,
          sourceMap: false,
          typeRoots: [`${process.cwd()}/node_modules/@types`],
        },
        exclude: [], // the seed lives in the scratch tmp (…/latest/test/gen/tmp), which the inherited repo tsconfig excludes
        include: [`${gen.dir}/thinglish.ts/**/*.ts`],
      }),
    );
    expect(() => Child.execFileSync('node_modules/.bin/tsc', ['-p', `${gen.dir}/tsconfig.json`], { stdio: 'pipe' })).not.toThrow();
  });

  it('convention 5 — templates: typeParameters on the template (Tree<C>), typeArguments on the binder (Package), in both dialects, at runtime', async () => {
    const treeJs = readFileSync(gen.js('Tree'), 'utf8');
    expect(treeJs).toContain('export class Tree extends Interface {');
    expect(treeJs).toContain("  static get typeParameters() {\n    return ['C'];\n  }");
    const folderJs = readFileSync(gen.js('Folder'), 'utf8');
    expect(folderJs).toContain('export class Folder extends File {');
    expect(folderJs).not.toContain('typeArguments'); // Folder binds nothing: it narrows the leaf's children, no template left to bind
    expect(folderJs).toContain("import { File } from './File.interface.js';");
    expect(readFileSync(gen.js('Component'), 'utf8')).toContain('export class Component extends Tree {');
    expect(readFileSync(gen.js('File'), 'utf8')).toContain('export class File extends Tree {');
    const treeTs = readFileSync(gen.ts('Tree'), 'utf8');
    expect(treeTs).toContain('export abstract class Tree<C extends Tree<any> = Tree<any>> extends Interface {');
    expect(treeTs).toContain("  static get typeParameters(): string[] {\n    return ['C'];\n  }");
    expect(treeTs).toContain('  abstract get children(): readonly C[];'); // a many-end read through an accessor is a READ-ONLY view (ucp.md T6)
    const folderTs = readFileSync(gen.ts('Folder'), 'utf8');
    expect(folderTs).toContain('export abstract class Folder extends File {');
    expect(folderTs).toContain('  abstract override get children(): readonly File[];');
    expect(readFileSync(gen.ts('Component'), 'utf8')).toContain('export abstract class Component extends Tree {');
    const packageTs = readFileSync(gen.ts('Package'), 'utf8'); // the binder: children are NEVER narrowed (ucp.md T6, 2026-09-30) — the narrowing is a NAMED view
    expect(packageTs).not.toContain('get children()');
    expect(packageTs).toContain('  get components(): UcpComponent[] {');
    const { Tree } = await gen.load('Tree');
    const { Component } = await gen.load('Component');
    const { Package } = await gen.load('Package');
    expect((Tree as { typeParameters: string[] }).typeParameters).toEqual(['C']);
    const { Folder } = await gen.load('Folder');
    expect((Component as { typeArguments: Record<string, unknown[]> }).typeArguments).toEqual({});
    expect((Folder as { typeArguments: Record<string, unknown[]> }).typeArguments).toEqual({});
    const { PackageModel } = await gen.load('PackageModel');
    expect((Package as { typeArguments: Record<string, unknown[]> }).typeArguments).toEqual({ UcpComponent: [PackageModel] });
  });

  it('ES2020 renders an interface as its abstract class WITHOUT members (they do not survive the build); Thinglish keeps them', () => {
    const catalog = new M1Catalog().init();
    const es = new M2ES2020Class().init().resolving(catalog).create(catalog.classNamed('Displayable')).toSource(); // U1 S3 ruling (oopPO 2026-10-14, cond 3): imports are DERIVED from the stored dependency units - render through the catalog
    // abstract members do not survive; the generated static namespace and component getters do (spec/ior.md rule 9: concrete
    // identity, not an abstract member; S4b carrier: `component` = the OWNER component's key, here the package itself)
    expect(es).toBe("import { Interface } from './Interface.js';\n\nexport class Displayable extends Interface {\n  constructor() {\n    super();\n  }\n\n  static get namespace() {\n    return 'com.ceruleanCircle.Web4MDA';\n  }\n\n  static get component() {\n    return 'com.ceruleanCircle.Web4MDA';\n  }\n}\n");
    expect(new M2ThinglishClass().init().create(catalog.classNamed('Displayable')).toSource()).toContain('get displayName() {');
  });

  it('is failable: a seeded interface shows up in implements (both dialects) and in the diagram', () => {
    const c = new M1Catalog().init().classNamed('UcpComponent');
    const serializable = new RelationshipModel();
    serializable.kind = 'realization';
    serializable.target = 'Serializable';
    c.relationships.push(serializable);
    expect(new M2ThinglishClass().init().create(c).toSource()).toContain('return [Displayable, Component, Folder, Serializable];');
    expect(new M2ThinglishTypescriptClass().init().create(c).toSource()).toContain('implements Displayable, Component, Folder, Serializable {');
  });
});

describe('thinglish.ts · FAILABILITY (oopTester RANK-1): tsc genuinely rejects a type error', () => {
  it('is failable: tsc (the gate instrument) FAILS on a .ts referencing an unknown type', () => {
    const dir = new Scratch().at(import.meta.url).fixture('w4mda-tsc-fail');
    writeFileSync(`${dir}/package.json`, '{ "type": "module" }');
    writeFileSync(
      `${dir}/tsconfig.json`,
      JSON.stringify({
        extends: `${process.cwd()}/tsconfig.json`,
        compilerOptions: { rootDir: dir, noEmit: true, declaration: false, declarationMap: false, sourceMap: false, typeRoots: [`${process.cwd()}/node_modules/@types`] },
        exclude: [], // the seed lives in the scratch tmp (…/latest/test/gen/tmp), which the inherited repo tsconfig excludes
        include: [`${dir}/**/*.ts`],
      }),
    );
    writeFileSync(`${dir}/Bad.class.ts`, 'export class Bad {\n  value: NoSuchType = 1;\n}\n');
    let threw = false;
    try {
      Child.execFileSync('node_modules/.bin/tsc', ['-p', `${dir}/tsconfig.json`], { stdio: 'pipe' });
    } catch {
      threw = true;
    }
    rmSync(dir, { recursive: true, force: true });
    expect(threw).toBe(true); // tsc rejects the unknown type -> the thinglish.ts gate CAN go red
  });
});
