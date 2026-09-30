import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { Component } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Component.js';
import { DefaultFile } from '../Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { Displayable } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Displayable.js';
import { File } from '../Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer3/File.js';
import { Folder } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Folder.js';
import { Interface } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/Interface.js';
import { M1Catalog } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Graph } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.js';
import { Model } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Model.js';
import { NodeShell } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/NodeShell.js';
import { Package } from '../Components/com/ceruleanCircle/Web4MDA/Package/latest/src/ts/EAM/layer2/Package.js';
import { Tree } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Tree.js';
import { UcpComponent } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpComponent.js';
import { UcpUnit } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpUnit.js';
import { Unit } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Unit.js';

/**
 * spec/ucp.md T1-T8, INCREMENT 1 (Tree = TreeNode, File a non-unit leaf, UcpUnit extends File) — oopTester gate at
 * 6dca1cb, on the PRODUCTION classes and on the GENERATED JS. Scan lists are DERIVED (catalog, src/ and gen/ walks).
 * SKIPPED visibly: T5.2-T5.5 (the Unit/scenario store — HELD; references — increment 2), T8's async fs wrapping and
 * BrowserFile (not built yet).
 */
class Lineage {
  constructor() {}
  init(): this {
    return this;
  }
  /** Every ancestor class of `k` (prototype chain of the constructor), nearest first. */
  of(k: unknown): unknown[] {
    const out: unknown[] = [];
    let p = Object.getPrototypeOf(k) as unknown;
    while (p !== null && p !== Function.prototype) {
      out.push(p);
      p = Object.getPrototypeOf(p) as unknown;
    }
    return out;
  }
  /** The interfaces a class declares, own or inherited (Thinglish `static get implements`). */
  implementsOf(k: unknown): unknown[] {
    return (k as { implements?: unknown[] }).implements ?? [];
  }
  /** Does any prototype in the chain of `k`'s instances define `member` as its own property? */
  defines(k: { prototype: object }, member: string): boolean {
    let p: object | null = k.prototype;
    while (p !== null && p !== Object.prototype) {
      if (Object.prototype.hasOwnProperty.call(p, member)) return true;
      p = Object.getPrototypeOf(p) as object | null;
    }
    return false;
  }
}

class Walk {
  constructor() {}
  init(): this {
    return this;
  }
  files(root: string): string[] {
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? this.files(`${root}/${e.name}`) : [`${root}/${e.name}`]));
  }
}

/** A plain object that is shaped like a File but is NOT a UcpUnit — the thing a UcpComponent must refuse. */
class ForeignFile {
  parent: Tree | undefined = undefined;
  children: Tree[] = [];
  constructor() {}
  get path(): string {
    return 'foreign';
  }
}

const L = new Lineage().init();
const V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('T1-T8 · increment 1 · production classes (oopTester)', () => {
  it('T1: Tree is a TreeNode template — Tree<C = Tree>, an Interface, typeParameters [C]', () => {
    expect(Object.getPrototypeOf(Tree)).toBe(Interface);
    expect(Tree.typeParameters).toEqual(['C']);
    const d = new DefaultFile().init();
    expect(d.parent).toBeUndefined();
    expect(Array.isArray(d.children)).toBe(true);
  });

  it('T1: Container is RETIRED — no src file, no catalog class, no reference in any interfaces/superclass/typeArguments, not in the graph (derived scan)', () => {
    const src = new Walk().init().files('Components');
    expect(src.filter((f) => /\/Container\.ts$/.test(f))).toEqual([]);
    const classes = new M1Catalog().init().classes();
    expect(classes.length).toBeGreaterThan(30);
    expect(classes.map((c) => c.name)).not.toContain('Container');
    const refs = classes.filter(
      (c) => c.interfaces.some((i) => /\bContainer\b/.test(i)) || /\bContainer\b/.test(c.superclass) || Object.keys(c.typeArguments).includes('Container'),
    );
    expect(refs.map((c) => c.name)).toEqual([]);
    expect(new M1Graph().init().fromModel(new M1Catalog().init()).toSource()).not.toMatch(/\bContainer\b/);
  });

  it('T2: File is NOT a Unit — Unit is not in its chain nor its implements, and nothing in its chain defines uuid (T7: raw files carry none)', () => {
    expect(L.of(File)).not.toContain(Unit);
    expect(L.implementsOf(File)).not.toContain(Unit);
    expect(L.defines(File as unknown as { prototype: object }, 'uuid')).toBe(false);
    expect(L.of(File)).toContain(Tree);
  });

  it('T2: a File LEAF — children empty, FROZEN, one shared value, no add; a push is refused', () => {
    const a = new NodeShell().init();
    const b = new NodeShell().init();
    expect(a).toBeInstanceOf(File);
    expect(a.children).toEqual([]);
    expect(Object.isFrozen(a.children)).toBe(true);
    expect(a.children).toBe(b.children);
    expect('add' in a).toBe(false);
    expect(() => (a.children as Tree[]).push(new NodeShell().init())).toThrow(TypeError);
    expect(a.children).toEqual([]);
  });

  it('T2: path and breadcrumb are DERIVED by walking parent (move the leaf -> its path moves)', () => {
    const leaf = new NodeShell().init();
    expect(leaf.path).toBe('NodeShell');
    const one = new DefaultFile().init();
    const two = new DefaultFile().init();
    one.add(leaf);
    expect(leaf.parent).toBe(one);
    expect(leaf.path).toBe(`${one.path}/NodeShell`);
    expect(leaf.breadcrumb).toEqual([one, leaf]);
    leaf.parent = two;
    expect(leaf.path).toBe(`${two.path}/NodeShell`);
  });

  it('T3: Folder is a File that contains — Folder extends File; concrete folders add and hold children', () => {
    expect(L.of(Folder)).toContain(File);
    expect(L.implementsOf(UcpComponent)).toContain(Folder);
    const f = new DefaultFile().init();
    const leaf = new NodeShell().init();
    expect(f.add(leaf)).toBe(f);
    expect(f.children).toEqual([leaf]);
  });

  it('T4: UcpUnit extends File and realises Unit — a unit is a file that is ALSO unique', () => {
    expect(L.of(UcpUnit)).toContain(File);
    expect(L.implementsOf(UcpUnit)).toContain(Unit);
    expect(L.of(UcpUnit)).not.toContain(Unit);
  });

  it('T5.1: a unit WITH a model is unique — a v4 uuid, a different one per instance', () => {
    const a = new DefaultFile().init();
    const b = new DefaultFile().init();
    expect(a.uuid).toMatch(V4);
    expect(b.uuid).toMatch(V4);
    expect(a.uuid).not.toBe(b.uuid);
  });

  it.skip('T5.2-T5.5: ONE central place, ln-link references, references tracked in UnitModel, copies in sync — HELD (the Unit/scenario store) / references = increment 2', () => {});

  it('T6: UcpComponent extends UcpUnit, implements Displayable + Component + Folder, holds UcpUnits ONLY (runtime guard)', () => {
    expect(L.of(UcpComponent)).toContain(UcpUnit);
    for (const i of [Displayable, Component, Folder]) expect(L.implementsOf(UcpComponent)).toContain(i);
    const c = new DefaultFile().init();
    expect(() => c.add(new ForeignFile() as unknown as UcpUnit)).toThrow(/holds UcpUnits only/);
    expect(c.children).toEqual([]);
    expect(L.of(Package)).toContain(UcpComponent);
    const p = new Package().init();
    const inner = new Package().init();
    p.add(inner);
    expect(p.children).toEqual([inner]);
  });

  it('T7: Model extends Unit — every object with a model is a unit', () => {
    expect(L.of(Model)).toContain(Unit);
  });

  it('T8: DefaultFile is a UcpComponent — therefore a unit (uuid) and a folder (add)', () => {
    for (const k of [UcpComponent, UcpUnit, File]) expect(L.of(DefaultFile)).toContain(k);
    const d = new DefaultFile().init();
    expect(d.uuid).toMatch(V4);
    expect(typeof d.add).toBe('function');
  });

  it.skip('T8: DefaultFile as the layer-2 async Node fs wrapper, and a layer-4 BrowserFile executed server-side — NOT BUILT (spec\'d LATER)', () => {});

  it('the model draws the new chain — Tree <|-- File, File <|-- Folder, File <|-- UcpUnit, Unit <|.. UcpUnit, UcpUnit <|-- UcpComponent', () => {
    const g = new M1Graph().init().fromModel(new M1Catalog().init()).toSource();
    for (const edge of ['Tree <|-- File', 'File <|-- Folder', 'File <|-- UcpUnit', 'Unit <|.. UcpUnit', 'Folder <|.. UcpComponent']) expect(g, edge).toContain(edge);
    expect(g).toMatch(/UcpUnit <\|-- UcpComponent\b/);
    expect(g).not.toMatch(/Unit <\|(--|\.\.) File\b/);
  });
});

describe('T2/T4/T6 · increment 1 · the GENERATED JS executes the same rules (oopTester)', () => {
  const gen = new Walk().init().files('gen').filter((f) => f.includes('/src/js/') && f.endsWith('.js'));
  const find = (name: string): string => {
    const hits = gen.filter((f) => f.endsWith(`/${name}.js`));
    if (hits.length !== 1) throw new Error(`generated ${name}.js: expected exactly one under /src/js/, found ${hits.length}`);
    return hits[0] ?? '';
  };
  const load = async (name: string): Promise<Record<string, unknown>> => (await import(pathToFileURL(`${process.cwd()}/${find(name)}`).href)) as Record<string, unknown>;

  it('generated: File is not a Unit; the leaf is frozen, shared, add-less; UcpComponent refuses a non-UcpUnit', async () => {
    const GFile = (await load('File'))['File'];
    const GUnit = (await load('Unit'))['Unit'];
    const GUcpUnit = (await load('UcpUnit'))['UcpUnit'];
    const GShell = (await load('NodeShell'))['NodeShell'] as new () => { init(): { children: unknown[] } };
    const GDefaultFile = (await load('DefaultFile'))['DefaultFile'] as new () => { init(): { add(c: unknown): unknown; children: unknown[] } };
    expect(L.of(GFile)).not.toContain(GUnit);
    expect(L.of(GUcpUnit)).toContain(GFile);
    expect(L.implementsOf(GUcpUnit)).toContain(GUnit);
    const a = new GShell().init();
    const b = new GShell().init();
    expect(Object.isFrozen(a.children)).toBe(true);
    expect(a.children).toBe(b.children);
    expect('add' in a).toBe(false);
    expect(() => a.children.push({})).toThrow(TypeError);
    const d = new GDefaultFile().init();
    expect(() => d.add(new ForeignFile())).toThrow(/holds UcpUnits only/);
    d.add(new GShell().init());
    expect(d.children).toHaveLength(1);
  });
});

describe('T2/T3/T4/T6 · increment 1 · the TYPES refuse what the runtime refuses (tsc seeds, failable both ways)', () => {
  it('tsc: a valid program compiles; each seed (add on a leaf, File as a Unit, a plain File into a UcpComponent) is a type error', () => {
    const dir = mkdtempSync(`${tmpdir()}/inc1-tsc-`);
    const root = process.cwd();
    try {
      writeFileSync(`${dir}/package.json`, '{ "type": "module" }');
      writeFileSync(
        `${dir}/tsconfig.json`,
        JSON.stringify({
          extends: `${root}/tsconfig.json`,
          compilerOptions: { rootDir: '/', noEmit: true, declaration: false, declarationMap: false, sourceMap: false, typeRoots: [`${root}/node_modules/@types`] },
          include: [`${dir}/*.ts`],
        }),
      );
      const head = [
        `import { NodeShell } from '${root}/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/NodeShell.js';`,
        `import { DefaultFile } from '${root}/Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';`,
        `import type { File } from '${root}/Components/com/ceruleanCircle/Web4MDA/DefaultFile/latest/src/ts/EAM/layer3/File.js';`,
        `import type { Unit } from '${root}/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Unit.js';`,
      ].join('\n');
      const programs: Record<string, string> = {
        control: `${head}\nconst f = new DefaultFile().init();\nf.add(new NodeShell().init());\nconst u: Unit = f;\nexport { u };\n`,
        'add on a leaf': `${head}\nnew NodeShell().init().add(new NodeShell().init());\n`,
        'File as a Unit': `${head}\ndeclare const file: File;\nconst u: Unit = file;\nexport { u };\n`,
        'plain File into a UcpComponent': `${head}\ndeclare const file: File;\nnew DefaultFile().init().add(file);\n`,
      };
      const result: Record<string, boolean> = {};
      for (const [label, code] of Object.entries(programs)) {
        writeFileSync(`${dir}/probe.ts`, code);
        try {
          execFileSync(`${root}/node_modules/.bin/tsc`, ['-p', `${dir}/tsconfig.json`], { stdio: 'pipe' });
          result[label] = true;
        } catch {
          result[label] = false;
        }
      }
      expect(result).toEqual({ control: true, 'add on a leaf': false, 'File as a Unit': false, 'plain File into a UcpComponent': false });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});
