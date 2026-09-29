import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { ImportModel } from '../../../src/ImportModel.js';
import { M1Catalog } from '../../../src/MOF/M1/M1Catalog.js';
import { Web4MDA } from '../../../src/Web4MDA.js';
import { PlantUmlServer as PlantUmlServerTs } from '../../../src/PlantUmlServer.js';
import { RadicalOopGate } from '../../../src/RadicalOopGate.js';
import { CatalogOracle } from '../../CatalogOracle.js';

/** Source with comment lines and blank lines removed — what generated TS is gated against. */
class NormalizedSource {
  private text = '';
  constructor() {}
  init(text: string): this {
    this.text = text
      .split('\n')
      .filter((l) => l.trim() !== '' && !/^\s*(\/\*\*|\*|\*\/|\/\/)/.test(l))
      // eamd-ucp AC7: MODULO import specifiers — both sides normalised to the imported NAME (src/ is flat, the layout
      // is not). A broken path cannot hide here: M1Layout.test proves every layout import resolves and executes.
      .map((l) => l.replace(/^(import (?:type )?\{[^}]*\} from )'[^']*\/([A-Za-z0-9]+)(?:\.class|\.interface)?\.js';$/, "$1'$2';"))
      .join('\n');
    return this;
  }
  toString(): string {
    return this.text;
  }
}

/**
 * The M1 class files under a source root, found RECURSIVELY (spec/eamd-ucp.md AC1). The ONLY exemption is the three
 * meta-level folders `MOF/M1`, `MOF/M2`, `MOF/M3` — the machinery, not M1 classes. Anything else, at any depth
 * (a loose `MOF/Loose.ts` included), is an M1 class and must be catalogued. The former flat `readdirSync('src')`
 * could not see below `src/`, which is how `MOF/OoshUnit.ts` escaped the catalog.
 */
class M1SourceFiles {
  private root = 'src';
  constructor() {}
  init(root: string = 'src'): this {
    this.root = root;
    return this;
  }
  get exempt(): string[] {
    return ['MOF/M1', 'MOF/M2']; // spec-11 inc-3 chunk 1: M3 is catalogued and reproduced — its exemption is LIFTED
  }
  names(): string[] {
    return this.walk('').sort();
  }
  private walk(relative: string): string[] {
    if (this.exempt.includes(relative)) return [];
    const dir = relative === '' ? this.root : `${this.root}/${relative}`;
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const path = relative === '' ? e.name : `${relative}/${e.name}`;
      if (e.isDirectory()) return this.walk(path);
      return e.name.endsWith('.ts') ? [e.name.replace(/\.ts$/, '')] : [];
    });
  }
}

/**
 * The abstract/concrete split judged by LAW (INC-1b): every catalogued class is filed exactly once, abstract iff its
 * own model says `isAbstract`, and interfaces are a subset of the abstract ones. The truth is each model's flag —
 * never a pinned list, and never the split compared with itself.
 */
class CatalogSplit {
  private catalog: M1Catalog = new M1Catalog().init();
  constructor() {}
  init(catalog: M1Catalog): this {
    this.catalog = catalog;
    return this;
  }
  violations(): string[] {
    const abstract = this.catalog.abstractClasses();
    const concrete = this.catalog.concreteClasses();
    const filed = [...abstract, ...concrete].map((c) => c.name);
    const all = new CatalogOracle().init(new M1Catalog().init()).names;
    return [
      ...all.filter((n) => !filed.includes(n)).map((n) => `unfiled ${n}`),
      ...all.filter((n) => filed.filter((f) => f === n).length > 1).map((n) => `twice ${n}`),
      ...abstract.filter((c) => !c.isAbstract).map((c) => `abstract-listed but not abstract ${c.name}`),
      ...concrete.filter((c) => c.isAbstract).map((c) => `concrete-listed but abstract ${c.name}`),
      ...this.catalog.interfaceClasses().filter((c) => !abstract.some((a) => a.name === c.name)).map((c) => `interface not abstract-listed ${c.name}`),
    ];
  }
}

describe('M1Catalog', () => {
  const root = mkdtempSync(`${tmpdir()}/web4mda-gen-`);
  afterAll(() => rmSync(root, { recursive: true, force: true }));

  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M1Catalog)).toEqual([]);
  });

  it('every generation step ends with its process constructor — a silent no-op pipeline is RED (mof.md §6, as amended: the chain is Web4MDA.steps, not package.json)', () => {
    const steps = new Web4MDA().init().steps;
    expect(steps.length).toBeGreaterThanOrEqual(4);
    for (const file of steps) {
      const source = readFileSync(file, 'utf8');
      const klass = /export class (\w+)/.exec(source)?.[1] ?? '';
      expect(klass, file).not.toBe('');
      expect(source.trimEnd().endsWith(`${klass}.start();`), `${file} must end with ${klass}.start();`).toBe(true);
    }
    const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { scripts: Record<string, string> };
    expect(Object.keys(pkg.scripts), 'exactly the TWO verbs start and test (bootstrap.md AC2, amended 2026-09-28)').toEqual(['start', 'test']);
  });

  it('lists exactly the M1 classes that exist as files in src/, RECURSIVELY, exempting only MOF/M1|M2|M3 (measured on disk; eamd-ucp AC1)', () => {
    const onDisk = new M1SourceFiles().init().names();
    const catalogued = new M1Catalog().init().classes().map((c) => c.name).sort();
    expect(catalogued).toEqual(onDisk);
  });

  it('every catalogued class has a distinct, once-minted uuid (D1)', () => {
    const uuids = new M1Catalog().init().classes().map((c) => c.uuid);
    expect(uuids.every((u) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(u))).toBe(true);
    expect(new Set(uuids).size).toBe(uuids.length);
    expect(new M1Catalog().init().classes().map((c) => c.uuid)).toEqual(uuids);
  });

  it('splits abstract and concrete classes — the PARTITION LAW against the flags of every model, never a pinned list (INC-1b)', () => {
    const catalog = new M1Catalog().init();
    expect(new CatalogSplit().init(catalog).violations()).toEqual([]);
    const interfaceNames = catalog.interfaceClasses().map((c) => c.name);
    expect(catalog.interfaceClasses().every((c) => c.isAbstract && (c.superclass === 'Interface' || interfaceNames.includes(c.superclass.replace(/<.*>$/, ''))))).toBe(true);
  });

  it('INC-1b: the partition law is FAILABLE — a split that drops a concrete class, or files a concrete class as abstract, is RED', () => {
    class Dropping extends M1Catalog {
      override concreteClasses(): ReturnType<M1Catalog['concreteClasses']> {
        return super.concreteClasses().slice(1);
      }
    }
    const first = new M1Catalog().init().concreteClasses()[0]?.name ?? '';
    expect(new CatalogSplit().init(new Dropping().init()).violations()).toEqual([`unfiled ${first}`]);
    class Misfiling extends M1Catalog {
      override abstractClasses(): ReturnType<M1Catalog['abstractClasses']> {
        return [...super.abstractClasses(), ...super.concreteClasses().slice(0, 1)];
      }
    }
    expect(new CatalogSplit().init(new Misfiling().init()).violations()).toEqual([`twice ${first}`, `abstract-listed but not abstract ${first}`]);
  });

  const names = new M1Catalog().init().classes().map((c) => c.name); // derived from ground truth, never a hand list (AC4 coverage law)

  const interfaces = ['Unit', 'Tree', 'Container', 'Displayable', 'Component', 'View', 'File', 'Folder'];

  // eamd-ucp AC5: the generated tree is the ONLY address — every read asks the layout for the class's Folder.
  const layout = new M1Catalog().init().layout(root);
  const where = (name: string, directory: string): string => layout.classFolder(name, directory).path;

  it('generate() writes every class in every language: ts, js, thinglish.ts, thinglish.js, puml (+ derived svg), mmd', async () => {
    const written = (await new M1Catalog().init().generate(root)).map((p) => p.slice(root.length + 1));
    const svgReachable = await new PlantUmlServerTs().init().isReachable();
    const at = (n: string, directory: string, file: string): string => `${where(n, directory).slice(root.length + 1)}/${file}`;
    const expected = [
      ...names.map((n) => at(n, 'ts', `${n}.ts`)),
      ...names.map((n) => at(n, 'js', `${n}.js`)),
      ...names.map((n) => at(n, 'thinglish.ts', `${n}.${interfaces.includes(n) ? 'interface' : 'class'}.ts`)),
      ...names.map((n) => at(n, 'thinglish.js', `${n}.${interfaces.includes(n) ? 'interface' : 'class'}.js`)),
      ...names.flatMap((n) => (svgReachable ? [at(n, 'puml', `${n}.puml`), at(n, 'svg', `${n}.svg`)] : [at(n, 'puml', `${n}.puml`)])),
      ...names.map((n) => at(n, 'mmd', `${n}.mmd`)),
    ];
    expect(written).toEqual(expected);
  });

  it('generated puml + mmd carry each class by name and uuid', () => {
    const catalog = new M1Catalog().init();
    for (const c of catalog.classes()) {
      expect(readFileSync(`${where(c.name, 'puml')}/${c.name}.puml`, 'utf8')).toContain(`${c.isInterface ? 'interface' : 'class'} ${c.name}`);
      expect(readFileSync(`${where(c.name, 'puml')}/${c.name}.puml`, 'utf8')).toContain(c.uuid);
      expect(readFileSync(`${where(c.name, 'mmd')}/${c.name}.mmd`, 'utf8')).toContain(`class ${c.name}${c.typeParameters.length === 0 ? '' : `~${c.typeParameters.map((t) => t.split(' ')[0] ?? t).join(', ')}~`} {`);
      expect(readFileSync(`${where(c.name, 'mmd')}/${c.name}.mmd`, 'utf8')).toContain(c.uuid);
    }
  });

  it('generated svg is a rendered class diagram per class (skipped when no PlantUML server is reachable)', async (ctx) => {
    if (!(await new PlantUmlServerTs().init().isReachable())) ctx.skip();
    for (const name of names) {
      const svg = readFileSync(`${where(name, 'svg')}/${name}.svg`, 'utf8');
      expect(svg, name).toMatch(/^<svg /);
      expect(svg, name).toContain(name);
      expect(svg, name).not.toContain('Welcome to PlantUML');
    }
  });

  it('generated TS is identical to src/ (modulo comments/blank lines)', () => {
    for (const name of names) {
      const src = new NormalizedSource().init(readFileSync(`src/${new M1Catalog().init().classes().find((k) => k.name === name)?.sourceUnit ?? name}.ts`, 'utf8')).toString();
      const gen = new NormalizedSource().init(readFileSync(`${where(name, 'ts')}/${name}.ts`, 'utf8')).toString();
      expect(gen, name).toBe(src);
    }
  });

  it('generated JS is browser-ready ES module syntax: no types, no TS keywords, no node: imports, no bare process', () => {
    for (const name of names) {
      const js = readFileSync(`${where(name, 'js')}/${name}.js`, 'utf8');
      const code = js.replace(/'[^']*'/g, "''"); // keywords are gated in CODE, not inside string literals ('public' is a legal value)
      expect(code, name).not.toMatch(/: (Model|string|boolean|this|readonly)\b(?!\.)/); // ': this.' is a property access, never a type
      expect(code, name).not.toMatch(/\b(private|abstract|readonly|protected|public|override)\b/);
      expect(js, name).not.toMatch(/from 'node:/);
      expect(js, name).not.toMatch(/(?<![.\w])process\./);
      expect(js, name).toMatch(/^(import .* from '(?:\.\/|(?:\.\.\/)+)[\w./]+\.js';\n)*\n?export class \w+/);
    }
  });

  it('generated JS is semantically identical: it executes as ES modules with the same behaviour', async () => {
    const jsClass = async (name: string): Promise<new () => unknown> => {
      const module = (await import(pathToFileURL(`${where(name, 'js')}/${name}.js`).href)) as Record<string, new () => unknown>;
      const ctor = module[name];
      if (ctor === undefined) throw new Error(`${name} not exported`);
      return ctor;
    };
    const Model = await jsClass('Model');
    const TypedModel = await jsClass('TypedModel');
    const ItemModel = await jsClass('ItemModel');
    const Web4MDAModel = await jsClass('Web4MDAModel');
    const Web4MDA = await jsClass('Web4MDA');
    const w = new Web4MDA() as { isInitialized: boolean; describe(): string; init(): unknown };
    expect(w.isInitialized).toBe(false);
    expect(w.describe()).toBe('Web4MDA (uninitialized)');
    expect(w.init()).toBe(w);
    expect(w.isInitialized).toBe(true);
    expect(w.describe()).toBe('Web4MDA v0.1.0');
    const model = new Web4MDAModel() as { uuid: string; name: string; displayName: string; icon: string; badge: string; description: string };
    expect(new Web4MDAModel()).toBeInstanceOf(ItemModel);
    expect(new Web4MDAModel()).toBeInstanceOf(TypedModel);
    const concreteModels = new M1Catalog().init().concreteClasses().filter((c) => c.name.endsWith('Model') && c.name !== 'Web4MDAModel').map((c) => c.name); // derived from the catalog (gating canon)
    expect(concreteModels.length).toBeGreaterThanOrEqual(8);
    for (const name of concreteModels) {
      const instance = new (await jsClass(name))() as { displayName: string; icon: string; badge: string; description: string };
      expect(instance, name).toBeInstanceOf(ItemModel);
      expect([instance.displayName, instance.icon, instance.badge, instance.description], name).toEqual(['', 'symbol-misc', 'M1', 'a Web4MDA unit']); // central defaults (Defaults) — generated JS carries them too
    }
    expect([model.displayName, model.icon, model.badge, model.description]).toEqual(['Web4 MDA', 'symbol-structure', 'M1', 'Web4 Model-Driven Architecture']);
    expect(new Web4MDAModel()).toBeInstanceOf(Model);
    expect(model.name).toBe('');
    expect(model.uuid).toMatch(/^[0-9a-f-]{36}$/);
    expect(Web4MDA.length).toBe(0);
    const UcpComponent = await jsClass('UcpComponent');
    expect(w).toBeInstanceOf(UcpComponent);
    const displayable = w as unknown as { name: string; displayName: string; icon: string };
    expect([displayable.name, displayable.displayName, displayable.icon]).toEqual(['Web4MDA', 'Web4 MDA', 'symbol-structure']);
    const bare = new (await jsClass('PlantUmlServer'))() as { init(): { name: string; displayName: string } };
    expect([bare.init().name, bare.init().displayName]).toEqual(['PlantUmlServer', 'PlantUmlServer']);
    const RadicalOopGate = await jsClass('RadicalOopGate');
    const gate = new RadicalOopGate() as { init(): { check(ctor: unknown): string[] } };
    expect(gate.init().check(Web4MDA)).toEqual([]);
    class Broken {
      isInitialized = true;
      constructor(_a: number) {}
      init(): this {
        return this;
      }
    }
    expect(gate.init().check(Broken)).toEqual([
      'Broken: constructor takes 1 parameter(s), must take 0',
      'Broken: model before init() is undefined, must be {}',
      'Broken: isInitialized is true before init()',
    ]);
    const PlantUmlServer = await jsClass('PlantUmlServer');
    const server = new PlantUmlServer() as { init(): { encode(s: string): Promise<string>; url: string } };
    // (PlantUmlServer class already fetched above as `bare`)
    expect(await server.init().encode('@startuml\nclass A\n@enduml')).toMatch(/^[0-9A-Za-z_-]{10,}$/);
    expect(await server.init().encode('@startuml\nclass A\n@enduml')).toBe(await new PlantUmlServerTs().init().encode('@startuml\nclass A\n@enduml'));
  });

  it('a node: import is UNREPRESENTABLE (rule 8): an import names its declaring CLASS, so the specifier is always derived relative — never a bare module', () => {
    const catalog = new M1Catalog().init();
    const c = catalog.web4MDAClass();
    const seeded = new ImportModel();
    seeded.name = 'pathToFileURL';
    seeded.declaredBy = 'node:url'; // the seed: try to smuggle a platform module in as a "class"
    c.imports.unshift(seeded);
    const js = catalog.languages()[1]?.create(c).toSource() ?? '';
    expect(js).not.toMatch(/from 'node:/);
    expect(js).toContain("import { pathToFileURL } from './node:url.js';");
    expect(() => catalog.languages()[1]?.within(layout).create(c).toSource()).toThrow(/'node:url' is not a catalogued class/);
  });
});

describe('M1Catalog · FAILABILITY (oopTester RANK-1): catalog-lists-EXACTLY the recursive src scan', () => {
  it('eamd-ucp AC1 is failable: a LOOSE src/MOF/Loose.ts (the OoshUnit hole) is SEEN by the recursive scan; the meta-level folders are not', () => {
    const root = mkdtempSync(`${tmpdir()}/web4mda-src-`);
    try {
      for (const d of ['MOF/M1', 'MOF/M2', 'MOF/M3']) mkdirSync(`${root}/${d}`, { recursive: true });
      writeFileSync(`${root}/Real.ts`, '');
      writeFileSync(`${root}/MOF/M1/M1Machinery.ts`, '');
      writeFileSync(`${root}/MOF/M2/M2Machinery.ts`, '');
      expect(new M1SourceFiles().init(root).names()).toEqual(['Real']); // GREEN shape: exemptions honoured (M1, M2 — M3 is catalogued since spec-11 inc-3)
      writeFileSync(`${root}/MOF/M3/M3Machinery.ts`, '');
      expect(new M1SourceFiles().init(root).names()).toEqual(['M3Machinery', 'Real']); // M3 is NO LONGER exempt: an uncatalogued M3 file is SEEN
      rmSync(`${root}/MOF/M3/M3Machinery.ts`);
      writeFileSync(`${root}/MOF/Loose.ts`, ''); // the seed
      expect(new M1SourceFiles().init(root).names()).toEqual(['Loose', 'Real']); // SEEN -> the exact-match gate would RED
      expect(readdirSync(root).filter((f) => f.endsWith('.ts'))).toEqual(['Real.ts']); // the OLD flat scan is blind to it
      // recursive EVERYWHERE, not just MOF: an off-list depth is seen
      mkdirSync(`${root}/some/deep`, { recursive: true });
      writeFileSync(`${root}/some/deep/Deep.ts`, '');
      // the exemption is POSITIONAL BY DIRECTORY (equality, never a prefix): look-alikes of MOF/M1 are seen
      writeFileSync(`${root}/MOF/M1Loose.ts`, '');
      mkdirSync(`${root}/MOF/M1x`, { recursive: true });
      writeFileSync(`${root}/MOF/M1x/Lookalike.ts`, '');
      expect(new M1SourceFiles().init(root).names()).toEqual(['Deep', 'Lookalike', 'Loose', 'M1Loose', 'Real']);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('is failable: the exact-match gate catches an uncatalogued src class AND a dropped catalog entry', () => {
    const onDisk = new M1SourceFiles().init().names();
    const catalogued = new M1Catalog().init().classes().map((c) => c.name).sort();
    expect(catalogued).toEqual(onDisk); // the gate, green on the real tree
    expect(catalogued).not.toEqual([...onDisk, 'M2Ghost'].sort()); // an uncatalogued src class WOULD break it
    expect(catalogued.slice(0, -1)).not.toEqual(onDisk); // a DROPPED catalog entry WOULD break it
  });
});
