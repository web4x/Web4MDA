import { Child } from '../../../../../latest/test/Child.js';
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { M2AbstractClass } from '../../../../M2/M2AbstractClass/latest/src/ts/EAM/layer2/M2AbstractClass.js';
import { M2ES2020Class } from '../../../../M2/M2ES2020Class/latest/src/ts/EAM/layer2/M2ES2020Class.js';
import { M2MermaidClass } from '../../../../M2/M2MermaidClass/latest/src/ts/EAM/layer2/M2MermaidClass.js';
import { M2PlantUmlClass } from '../../../../M2/M2PlantUmlClass/latest/src/ts/EAM/layer2/M2PlantUmlClass.js';
import { M2TypescriptClass } from '../../../../M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M3Class } from '../src/ts/EAM/layer2/M3Class.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { Source } from '../../../../../latest/test/Source.js';
import { Scratch } from '../../../../../latest/test/Scratch.js';

/** The import lines of a source file — the only place a dependency can hide. */
const GENERATOR = new M1Catalog().init(); // what the pipeline GENERATES (spec 12 rule 6 a) — never scanned as a source

class Imports {
  private lines: string[] = [];
  constructor() {}
  init(path: string): this {
    this.lines = readFileSync(path, 'utf8')
      .split('\n')
      .filter((l) => /^import\b/.test(l));
    return this;
  }
  referencing(fragment: string): string[] {
    return this.lines.filter((l) => l.includes(fragment));
  }
}

/**
 * A STATIC import/export of a node builtin — any `node:x` specifier OR a bare builtin name ('fs', 'fs/promises', …) —
 * with the bare names DERIVED from module.builtinModules, never a hand list (inc 2 widened: a bare `from 'fs'` is as
 * browser-impure as `from 'node:fs'`). ONE detector, used by the gate AND by its failability proof.
 */
class StaticBuiltinImport {
  private pattern: RegExp = /(?!)/;
  constructor() {}
  init(): this {
    const bare = [...builtinModules].sort((a, b) => b.length - a.length).map((m) => m.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'));
    const spec = `['"](?:node:[^'"]+|${bare.join('|')})['"]`;
    this.pattern = new RegExp(`^\\s*(?:import|export)\\b[^;]*?\\bfrom\\s*${spec}|^\\s*import\\s*${spec}`, 'm');
    return this;
  }
  get names(): number {
    return builtinModules.length;
  }
  in(text: string): boolean {
    return this.pattern.test(text);
  }
}

/**
 * The AC1 HAZARD scan (oopTester/oopPO): load every class of a source tree at RUNTIME and read its OWN members —
 * one check catches every spelling (generic `create<T>(`, `async create(`, arrow `readonly create = () =>`, …),
 * because they all become the same own property. A static `create`/`instantiate` or a prototype `instantiate` is a
 * factory. (The INSTANCE `create(classModel)` of the language classes is NOT flagged: it is Tron's open question.)
 */
class Factories {
  private dir = '';
  constructor() {}
  init(dir: string): this {
    this.dir = dir;
    return this;
  }
  files(): string[] {
    const out: string[] = [];
    const walk = (d: string): void => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        if (e.isDirectory() && !new M1Catalog().isScratch(`${d}/${e.name}`)) walk(`${d}/${e.name}`);
        else if (e.name.endsWith('.ts') && !e.name.endsWith('.test.ts') && !`${d}/`.slice(this.dir.length).includes('/latest/test/') && !GENERATOR.isGenerated(`${d}/`)) out.push(`${d}/${e.name}`); // AC4b: never a component's test/ BELOW the scan root (a seed root may itself live in latest/test/gen — the scratch law); never generated output (spec 12 rule 6 a)
      }
    };
    walk(this.dir);
    return out;
  }
  async classes(): Promise<Array<{ file: string; ctor: Function }>> {
    const out: Array<{ file: string; ctor: Function }> = [];
    for (const file of this.files()) {
      const module = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
      for (const value of Object.values(module)) if (typeof value === 'function' && value.prototype !== undefined) out.push({ file, ctor: value as Function });
    }
    return out;
  }
  async violations(): Promise<string[]> {
    const out: string[] = [];
    for (const { file, ctor } of await this.classes()) {
      for (const n of Object.getOwnPropertyNames(ctor)) if (n === 'create' || n === 'instantiate') out.push(`${file}: static ${ctor.name}.${n}`);
      for (const n of Object.getOwnPropertyNames(ctor.prototype)) if (n === 'instantiate') out.push(`${file}: ${ctor.name}.prototype.${n}`);
    }
    return out;
  }
}

/** Source with comments + blank lines removed and import specifiers normalised to the imported NAME (eamd-ucp AC7). */
class Reproduced {
  private text = '';
  constructor() {}
  init(source: string): this {
    this.text = source
      .split('\n')
      .filter((l) => l.trim() !== '' && !/^\s*(\/\*\*|\*|\*\/|\/\/)/.test(l))
      .map((l) => l.replace(/^(import (?:type )?\{[^}]*\} from )'[^']*\/([A-Za-z0-9]+)(?:\.class|\.interface)?\.js';$/, "$1'$2';"))
      .join('\n');
    return this;
  }
  toString(): string {
    return this.text;
  }
}

/**
 * S3 slice 0b re-fix (oopTester F3 at 973529a5: the partition asserts were complementary filters of ONE list — true for
 * every input). Which part-end models each AC5 arm's loop ACTUALLY asserted, recorded INSIDE the loops: a name an arm
 * skips (a `continue`, a narrowed loop) is missing from its record, so COMPLETE and DISJOINT are measured on what ran.
 */
class ArmCoverage {
  b: string[] = [];
  d: string[] = [];
  constructor() {}
  init(): this {
    return this;
  }
  /** Part-end models NO arm asserted — named. */
  uncovered(parts: string[]): string[] {
    const covered = new Set([...this.b, ...this.d]);
    return parts.filter((name) => !covered.has(name));
  }
  /** Part-end models BOTH arms asserted — named. */
  doubled(parts: string[]): string[] {
    return parts.filter((name) => this.b.includes(name) && this.d.includes(name));
  }
}

/** eamd-ucp rule 2 + D1, derived INDEPENDENTLY of M1Catalog.packageModel() (oopPO: an oracle never asks the code under test):
 *  the package is the ONE class whose qualified name (`namespace.name`) roots EVERY other class's namespace. RULE + DATA only. */
class PackageRoot {
  private name = '';
  constructor() {}
  init(classes: Array<{ name: string; namespace: string }>): this {
    const roots = classes.filter((p) => {
      const q = `${p.namespace}.${p.name}`;
      return classes.every((c) => c === p || c.namespace === q || c.namespace.startsWith(`${q}.`));
    });
    if (roots.length !== 1) throw new Error(`PackageRoot: exactly ONE class's qualified name must root every namespace (rule 2, D1) — found ${roots.length}`);
    const pkg = roots[0];
    this.name = pkg === undefined ? '' : `${pkg.namespace}.${pkg.name}`;
    return this;
  }
  get qualified(): string {
    return this.name;
  }
}
/** The package root, from the catalog's model DATA (memoized; computed on first use, after the store is loaded). */
let rootMemo = '';
const root = (): string => (rootMemo !== '' ? rootMemo : (rootMemo = new PackageRoot().init(new M1Catalog().init().classes()).qualified));

describe('M3Class', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(M3Class)).toEqual([]);
    expect(new M3Class().init().name).toBe('M3Class');
  });

  it('M3 MUST NOT depend on M2 (Tron): no file in src/MOF/M3 imports from M2', () => {
    const m3 = new Source().init().atLevel('M3'); // by META-LEVEL over the whole tree — M3Element (Package src) included
    expect(m3).toContain('M3Element');
    for (const f of m3) {
      expect(new Imports().init(new Source().init().of(f)).referencing('/M2/'), f).toEqual([]);
    }
  });

  it('is failable by INJECTION: the import gate SEES a seeded /M2/ import in a scratch source, and nothing in the same source without it', () => {
    // The seed INJECTS its own fault (oopPO rule, I6): it never relies on a product file happening to import M2.
    const dir = new Scratch().at(import.meta.url).fixture('m3-imports');
    const clean = "import { Model } from '../../layer3/Model.js';\nexport class X {}\n";
    writeFileSync(`${dir}/Clean.ts`, clean);
    writeFileSync(`${dir}/Seeded.ts`, `import { M2Leak } from '../../../M2/M2Leak/latest/src/ts/EAM/layer2/M2Leak.js';\n${clean}`); // SEED
    expect(new Imports().init(`${dir}/Clean.ts`).referencing('/M2/'), 'GREEN control').toEqual([]);
    expect(new Imports().init(`${dir}/Seeded.ts`).referencing('/M2/'), 'the seeded M2 import is SEEN').toHaveLength(1);
    rmSync(dir, { recursive: true, force: true });
  });

  it('spec/mof-self.md AC1 — no factories, by the HAZARD: every src class loaded at runtime has NO own static create/instantiate and no prototype instantiate', async () => {
    const scan = new Factories().init('EAMD.ucp/Components');
    expect((await scan.classes()).length).toBeGreaterThan(40); // every src class was loaded, not an empty list
    expect(await scan.violations()).toEqual([]);
  });

  it('AC1 is failable by the HAZARD: REAL TypeScript source files with each factory spelling are SEEN (seed -> RED)', async () => {
    const dir = new Scratch().at(import.meta.url).fixture('web4mda-ac1');
    try {
      writeFileSync(`${dir}/Generic.ts`, 'export class Generic {\n  constructor() {}\n  static create<T>(): T | undefined {\n    return undefined;\n  }\n}\n');
      writeFileSync(`${dir}/Async.ts`, 'export class Async {\n  constructor() {}\n  static async create(): Promise<Async> {\n    return new Async();\n  }\n}\n');
      writeFileSync(`${dir}/Arrow.ts`, 'export class Arrow {\n  static readonly create = (): Arrow => new Arrow();\n  constructor() {}\n}\n');
      writeFileSync(`${dir}/Instantiate.ts`, 'export class Instantiate {\n  constructor() {}\n  instantiate<X>(c: new () => X): X {\n    return new c();\n  }\n  use(): Instantiate {\n    return this.instantiate<Instantiate>(Instantiate);\n  }\n}\n');
      const seen = (await new Factories().init(dir).violations()).map((v) => v.replace(`${dir}/`, ''));
      expect(seen.sort()).toEqual(['Arrow.ts: static Arrow.create', 'Async.ts: static Async.create', 'Generic.ts: static Generic.create', 'Instantiate.ts: Instantiate.prototype.instantiate']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('AC1 coverage (oopTester) — the production scan reaches EVERY src file, derived by an independent `find` (not a count), and each file contributes its class', async () => {
    const scan = new Factories().init('EAMD.ucp/Components');
    const generated = GENERATOR.homeDirectories.flatMap((d) => ['!', '-path', `*/latest/src/${d}/*`]); // the oracle excludes what the generator WROTE — derived from it; -type f: a DIRECTORY named thinglish.ts matches -name '*.ts'
    const onDisk = Child.execFileSync('find', ['EAMD.ucp/Components', '-path', `*/latest/${new M1Catalog().scratchFolder}`, '-prune', '-o', '-type', 'f', '-name', '*.ts', '!', '-name', '*.test.ts', '!', '-path', '*/latest/test/*', ...generated, '-print'], { encoding: 'utf8' }) // H3: find PRUNES the scratch folder
      .split('\n')
      .filter((f) => f !== '')
      .sort();
    expect(onDisk.filter((f) => f.startsWith('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/')).length).toBeGreaterThan(0); // non-empty: src/MOF is in the enumeration
    expect(scan.files().sort()).toEqual(onDisk); // the walk reaches exactly what is on disk
    const withClass = new Set((await scan.classes()).map((c) => c.file));
    expect(onDisk.filter((f) => !withClass.has(f))).toEqual([]); // no file is silently skipped by the runtime load
  });

  it('AC1 secondary — the file scan also catches the four spellings (generic, async, arrow property, generic call)', () => {
    const factory = /\bstatic\s+(?:override\s+)?(?:async\s+)?(?:readonly\s+)?create\s*(?:<[^>]*>)?\s*[(=]|\.instantiate\s*(?:<[^>]*>)?\s*\(/;
    const files = new Factories().init('EAMD.ucp/Components').files();
    expect(files.length).toBeGreaterThan(40);
    expect(files.filter((f) => factory.test(readFileSync(f, 'utf8')))).toEqual([]);
    for (const seed of ['  static create<T>(): T {', '  static async create(): Promise<X> {', '  static readonly create = () => new X();', 'x.instantiate<X>(X)', '  static override create(model?: Model): M2X {']) expect(factory.test(seed), seed).toBe(true);
  });

  it('spec/mof-self.md inc 2 (bootstrap AC4 WIDENED): NO src file — MOF included — has a STATIC import of a node builtin (node:x OR bare, from module.builtinModules); node capability is a dynamic import', () => {
    const staticNode = new StaticBuiltinImport().init();
    expect(staticNode.names).toBeGreaterThan(50); // the builtin list is DERIVED from the running node, never empty
    const files = new Factories().init('EAMD.ucp/Components').files();
    expect(files.filter((f) => f.includes('/MOF/')).length).toBeGreaterThan(20); // MOF is IN the scan, not exempt
    expect(files.filter((f) => staticNode.in(readFileSync(f, 'utf8')))).toEqual([]);
    // the sanctioned form exists AS CODE and is NOT flagged (node:fs/promises since spec 12: NodeJSFile/NodeJSFolder).
    // oopTester (gate owner, 57927eb): read CODE, not text — M1Catalog's MODELLED body strings contain the same text as
    // data, so a raw-text check stayed green with the form removed from every real file (seed measured on a clone).
    const sanctionedAsCode = (text: string): boolean => {
      const literals: string[] = [];
      const code = text
        .replace(/\/\*[\s\S]*?\*\//g, ' ')
        .replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1 ')
        .replace(/`(?:\\[\s\S]|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, (lit) => {
          literals.push(lit.slice(1, -1));
          return ` S${literals.length - 1} `;
        });
      return [...code.matchAll(/\bawait\s+import\s*\(\s*S(\d+)\b/g)].some((m) => /^node:fs(\/promises)?$/.test(literals[Number(m[1])] ?? ''));
    };
    expect(files.some((f) => sanctionedAsCode(readFileSync(f, 'utf8')))).toBe(true);
    expect(sanctionedAsCode("body: ['const fs = await import(\\'node:fs/promises\\');'],")).toBe(false); // a modelled body string is DATA
  });

  it('inc 2 gate is failable: REAL seed files with each static builtin form (node: AND bare) are SEEN; a dynamic import is not (seed -> RED, revert -> GREEN)', () => {
    const staticNode = new StaticBuiltinImport().init();
    const dir = new Scratch().at(import.meta.url).fixture('web4mda-inc2');
    try {
      const seeds: Record<string, string> = {
        'Named.ts': "import { writeFileSync } from 'node:fs';\nexport class Named {\n  constructor() {}\n}\n",
        'Type.ts': "import type { Stats } from 'node:fs';\nexport class Type {\n  constructor() {}\n}\n",
        'Bare.ts': "import 'node:process';\nexport class Bare {\n  constructor() {}\n}\n",
        'ReExport.ts': "export { createHash } from 'node:crypto';\n",
        'Dynamic.ts': "export class Dynamic {\n  constructor() {}\n  async read(): Promise<string> {\n    const fs = await import('node:fs');\n    return fs.readFileSync('x', 'utf8');\n  }\n}\n",
        'BareNamed.ts': "import { readFileSync } from 'fs';\nexport class BareNamed {\n  constructor() {}\n}\n",
        'BareSide.ts': "import 'process';\nexport class BareSide {\n  constructor() {}\n}\n",
        'BareSub.ts': "import { readFile } from 'fs/promises';\nexport class BareSub {\n  constructor() {}\n}\n",
        'BareDynamic.ts': "export class BareDynamic {\n  constructor() {}\n  async read(): Promise<string> {\n    const fs = await import('fs');\n    return fs.readFileSync('x', 'utf8');\n  }\n}\n",
        'Local.ts': "import { Model } from './Model.js';\nexport class Local {\n  constructor() {}\n}\n",
      };
      for (const [f, text] of Object.entries(seeds)) writeFileSync(`${dir}/${f}`, text);
      const red = new Factories().init(dir).files().filter((f) => staticNode.in(readFileSync(f, 'utf8'))).map((f) => f.replace(`${dir}/`, '')).sort();
      // GREEN: Dynamic + BareDynamic (the sanctioned dynamic form) and Local (a relative import is never a builtin)
      expect(red).toEqual(['Bare.ts', 'BareNamed.ts', 'BareSide.ts', 'BareSub.ts', 'Named.ts', 'ReExport.ts', 'Type.ts']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('spec-11 inc-3 (M3, M1, M2): EVERY src/MOF/M1|M2|M3 file equals the TypeScript its catalog entry generates, modulo imports — the whole MOF is reproduced, the catalog is the source; the ONE exemption is src/MOF/M1/M1Catalog.ts (Tron d2cf919)', () => {
    const catalog = new M1Catalog().init();
    const ts = new M2TypescriptClass().init();
    const exempt = [catalog.placedModel().sourceUnit(catalog.packageQualifiedName())]; // the ONE placed, uncatalogued MOF unit — DERIVED from its model, by exact path
    let reproduced = 0;
    for (const level of ['M1', 'M2', 'M3'] as const) {
      const files = new Source().init().atLevel(level); // by META-LEVEL over the whole tree, not by folder (L1): M3Element included // derived from disk
      expect(files.length, level).toBeGreaterThan(0);
      for (const name of files) {
        if (exempt.includes(`MOF/${level}/${name}`)) continue;
        const entry = catalog.classes().find((c) => c.name === name && c.namespace === `${root()}.MOF.${level}`);
        expect(entry, `${level}/${name} has no MOF.${level} catalog entry`).toBeDefined();
        if (entry === undefined) continue;
        expect(new Reproduced().init(ts.create(entry).toSource()).toString(), `${level}/${name}`).toBe(new Reproduced().init(readFileSync(new Source().init().of(entry.name), 'utf8')).toString());
        reproduced++;
      }
    }
    expect(catalog.classes().some((c) => c.name === 'M1Catalog')).toBe(false); // the exempt unit is NOT catalogued (it cannot catalogue itself)
    expect(reproduced).toBeGreaterThan(20); // derived above; this guard only stops a vacuous pass
  });

  it('spec 12 AC5 (inc 5b B2): for EVERY catalogued class of EVERY component (derived from the loaded catalog), the committed src equals the TypeScript its model source generates, modulo imports', () => {
    const catalog = new M1Catalog().init();
    const ts = new M2TypescriptClass().init().resolving(catalog); // a model's references are resolved by the catalog at generation time (I6.5, AC12)
    const classes = catalog.classes();
    expect(classes.length).toBeGreaterThan(60);
    const drifted = classes.filter((c) => new Reproduced().init(ts.create(c).toSource()).toString() !== new Reproduced().init(readFileSync(new Source().init().of(c.name), 'utf8')).toString()).map((c) => c.name);
    expect(drifted).toEqual([]);
  });

  it('spec 12 AC5 is failable: a HAND-EDIT seeded into a committed src (a copy — never the served tree) no longer equals its model\'s rendering (seed -> RED)', () => {
    const entry = new M1Catalog().init().classNamed('FileServer');
    const src = readFileSync(new Source().init().of('FileServer'), 'utf8');
    const rendered = new Reproduced().init(new M2TypescriptClass().init().create(entry).toSource()).toString();
    expect(rendered).toBe(new Reproduced().init(src).toString());
    const handEdited = src.replace(/^(export class FileServer\b[^\n]*\n)/m, '$1  handEdit = 1;\n'); // the seed: a hand-written attribute in src
    expect(handEdited).not.toBe(src);
    expect(rendered).not.toBe(new Reproduced().init(handEdited).toString());
  });

  it('spec 12 AC5 .resolving(catalog) is NOT a weakening (oopTester I6, independent): a class WITHOUT reference ends renders byte-identical bare vs resolving; for EVERY model WITH resolved ends the resolving render reproduces its src and a hand-edit OR a removed getter seeded into a COPY of that src is RED', () => {
    const catalog = new M1Catalog().init();
    const bare = new M2TypescriptClass().init();
    const resolving = new M2TypescriptClass().init().resolving(catalog);
    const hasContains = (name: string): boolean => catalog.classNamed(name).relationships.some((r) => r.kind === 'contains' && r.name !== '');
    // (a) resolving ADDS NOTHING where there is nothing to resolve — so it cannot mask a drift there.
    const parts = catalog.partEnds(); // S2: part ends are resolved by the catalog too
    const plain = catalog.classes().filter((c) => !hasContains(c.name) && !parts.has(c.name));
    expect(plain.length, 'non-vacuous: most classes carry no reference end').toBeGreaterThan(40);
    const changed = plain.filter((c) => bare.create(c).toSource() !== resolving.create(c).toSource()).map((c) => c.name);
    expect(changed, changed.join(', ')).toEqual([]);
    // (b) every model the catalog resolves: reproduced, and both injected seeds go RED (derived, never a hand list).
    const resolved = [...catalog.referenceEnds().keys()];
    for (const n of ['LinkModel', 'TaggedProfileModel', 'IorModel']) expect(resolved, `resolved models must include ${n}`).toContain(n);
    const arms = new ArmCoverage().init();
    for (const name of resolved) {
      const src = readFileSync(new Source().init().of(name), 'utf8');
      const rendered = new Reproduced().init(resolving.create(catalog.classNamed(name)).toSource()).toString();
      expect(rendered, `${name}: the resolving render carries its referenceEnds getter`).toMatch(/get referenceEnds\(\)/);
      expect(rendered, `${name}: reproduces its committed src`).toBe(new Reproduced().init(src).toString());
      const handEdited = src.replace(new RegExp(`^(export (?:abstract )?class ${name}\\b[^\\n]*\\n)`, 'm'), '$1  handEdit = 1;\n'); // SEED 1
      expect(handEdited, `${name}: seed 1 applied`).not.toBe(src);
      expect(rendered, `${name}: hand-edit -> RED`).not.toBe(new Reproduced().init(handEdited).toString());
      const getterGone = src.replace(/\n  static (?:override )?get referenceEnds\(\)[^\n]*\{\n[^\n]*\n  \}\n/, '\n'); // SEED 2: the getter silently omitted
      expect(getterGone, `${name}: seed 2 applied`).not.toBe(src);
      expect(rendered, `${name}: removed getter -> RED`).not.toBe(new Reproduced().init(getterGone).toString());
      arms.b.push(name); // recorded AFTER its asserts: arm (b) asserted this model
    }
    // (c) S2: every model with derived PART ends — the resolving render carries `partEnds`, reproduces its src, and an
    // omitted getter goes RED (derived from M1Catalog.partEnds, never a hand list).
    expect(parts.size, 'non-vacuous: part ends exist').toBeGreaterThan(0);
    for (const name of parts.keys()) {
      const src = readFileSync(new Source().init().of(name), 'utf8');
      const rendered = new Reproduced().init(resolving.create(catalog.classNamed(name)).toSource()).toString();
      expect(rendered, `${name}: the resolving render carries its partEnds getter`).toMatch(/get partEnds\(\)/);
      expect(rendered, `${name}: reproduces its committed src`).toBe(new Reproduced().init(src).toString());
      const getterGone = src.replace(/\n  static (?:override )?get partEnds\(\)[^\n]*\{\n[^\n]*\n  \}\n/, '\n'); // SEED: the getter silently omitted
      expect(getterGone, `${name}: seed applied`).not.toBe(src);
      expect(rendered, `${name}: removed partEnds getter -> RED`).not.toBe(new Reproduced().init(getterGone).toString());
    }
    // (d) S2 audit F1 (oopTester): (c) compares the render with src — self-referential if both drift together. Independent:
    // the resolving render MINUS its partEnds getter equals the BARE render (blank lines normalised) — resolving adds the
    // getter and NOTHING else. Models that also carry reference ends are refused bare (I6.5b) and are covered by (b).
    const getter = /\n  static (?:override )?get partEnds\(\)[^\n]*\{\n[^\n]*\n  \}\n/;
    // S3 slice 0b (oopTester): ONE predicate — (d) admits EXACTLY the complement of (b)'s set within the part-end models.
    // COMPLETE/DISJOINT are measured on what each loop ACTUALLY asserted (ArmCoverage, F3) — never on the filters themselves.
    const bSet = new Set(resolved);
    const partsOnly = [...parts.keys()].filter((name) => !bSet.has(name));
    expect(partsOnly.length, 'non-vacuous: models with part ends and no reference ends exist').toBeGreaterThan(0);
    for (const name of partsOnly) {
      const full = resolving.create(catalog.classNamed(name)).toSource();
      const minus = full.replace(getter, '\n');
      expect(minus, `${name}: the getter is present to remove`).not.toBe(full);
      expect(new Reproduced().init(minus).toString(), `${name}: resolving − partEnds == bare`).toBe(new Reproduced().init(bare.create(catalog.classNamed(name)).toSource()).toString());
      arms.d.push(name); // recorded AFTER its asserts: arm (d) asserted this model
    }
    expect(arms.uncovered([...parts.keys()]), 'partition COMPLETE: every part-end model was ASSERTED by arm (b) or (d)').toEqual([]);
    expect(arms.doubled([...parts.keys()]), 'partition DISJOINT: no part-end model asserted by both arms').toEqual([]);
  });

  it('S3 slice 0b re-fix (oopTester F3) is failable: a `continue` seeded into EITHER arm loop leaves that model unasserted -> RED BY NAME; a model run by both arms -> RED BY NAME', () => {
    const catalog = new M1Catalog().init();
    const parts = [...catalog.partEnds().keys()];
    const bSet = new Set(catalog.referenceEnds().keys());
    const moved = parts[0] ?? '';
    expect(moved, 'non-vacuous: part-end models exist').not.toBe('');
    // the arms as the real test runs them: (b) over its predicate set, (d) over the part-end complement — seeds by name
    const run = (inB: Set<string>, skip: string, both: string): ArmCoverage => {
      const arms = new ArmCoverage().init();
      for (const name of inB) {
        if (name === skip) continue; // the seed in arm (b)
        arms.b.push(name);
      }
      for (const name of [...parts.filter((n) => !inB.has(n)), both].filter((n) => n !== '')) {
        if (name === skip) continue; // the seed in arm (d)
        arms.d.push(name);
      }
      return arms;
    };
    const withMoved = new Set([...bSet, moved]); // a part-end model ALSO holding reference ends — today none does, so arm (b) is seeded this way
    expect(run(bSet, '', '').uncovered(parts), 'GREEN shape today').toEqual([]);
    expect(run(withMoved, '', '').uncovered(parts), 'GREEN shape with a part-end model in (b)').toEqual([]);
    expect(run(bSet, moved, '').uncovered(parts), `continue in arm (d) on ${moved} -> RED by name`).toEqual([moved]);
    expect(run(withMoved, moved, '').uncovered(parts), `continue in arm (b) on ${moved} -> RED by name`).toEqual([moved]);
    expect(run(withMoved, '', moved).doubled(parts), 'a model asserted by both arms -> RED by name').toEqual([moved]);
  });

  it('I6.5b BARE RENDER REFUSES LOUDLY (oopTester I6): every concrete class WITH reference ends, rendered WITHOUT the catalog, throws BY NAME (class + every end) — refused, never silently omitted; failable by INJECTION into a model copy', () => {
    const catalog = new M1Catalog().init();
    const ends = (c: { relationships: Array<{ kind: string; name: string }> }): string[] => c.relationships.filter((r) => r.kind === 'contains' && r.name !== '').map((r) => r.name);
    const holders = catalog.classes().filter((c) => !c.isInterface && !c.isAbstract && ends(c).length > 0);
    for (const n of ['LinkModel', 'TaggedProfileModel', 'IorModel']) expect(holders.map((c) => c.name), `derived holders must include ${n}`).toContain(n);
    const refusal = (render: () => unknown): string => {
      try {
        render();
        return '';
      } catch (e) {
        return (e as Error).message;
      }
    };
    const silent: string[] = [];
    for (const language of [new M2TypescriptClass().init(), new M2ES2020Class().init()]) {
      for (const c of holders) {
        const message = refusal(() => language.create(c));
        const named = message.includes(c.name) && ends(c).every((e) => message.includes(e)) && message.includes('never silently omitted');
        if (!named) silent.push(`${language.constructor.name} ${c.name}: ${message === '' ? 'RENDERED (silent omission)' : `refused WITHOUT naming it: ${message.slice(0, 120)}`}`);
      }
    }
    expect(silent, silent.join(' | ')).toEqual([]);
    // INJECTION: a plain concrete class copy renders bare; the SAME copy with one injected `contains` end refuses by name.
    const seedCatalog = new M1Catalog().init();
    const plain = seedCatalog.classes().find((c) => !c.isInterface && !c.isAbstract && ends(c).length === 0);
    const donor = seedCatalog.classNamed('LinkModel').relationships.find((r) => r.kind === 'contains' && r.name !== '');
    if (plain === undefined || donor === undefined) throw new Error('fixture: a plain concrete class and a donor contains end');
    expect(refusal(() => new M2TypescriptClass().init().create(plain)), `GREEN control: ${plain.name} has no reference end`).toBe('');
    plain.relationships.push(donor); // SEED: one reference end injected into the copy
    const seeded = refusal(() => new M2TypescriptClass().init().create(plain));
    expect(seeded, 'the injected end makes the bare render REFUSE').not.toBe('');
    expect(seeded, 'refused BY NAME').toContain(plain.name);
    expect(seeded).toContain(donor.name);
  });

  it('the M3 reproduce gate is failable: a DRIFT seeded into one M3 catalog entry no longer matches its src file (seed -> RED)', () => {
    const entry = new M1Catalog().init().classes().find((c) => c.name === 'M3Method');
    if (entry === undefined) throw new Error('fixture: no M3Method entry');
    const drifted = entry.methods.find((m) => m.name === 'defaults');
    if (drifted === undefined) throw new Error('fixture: no defaults()');
    drifted.body = ['return {', "  name: 'M3Drifted',", '};']; // the seed
    const generated = new Reproduced().init(new M2TypescriptClass().init().create(entry).toSource()).toString();
    expect(generated).not.toBe(new Reproduced().init(readFileSync(new Source().init().of(entry.name), 'utf8')).toString());
  });

  it('the MOF reproduce gate is failable at M1 AND M2 too: a DRIFT seeded into one method body of an M1 and an M2 entry no longer matches its src file (seed -> RED)', () => {
    for (const level of [`${root()}.MOF.M1`, `${root()}.MOF.M2`]) {
      const entry = new M1Catalog().init().classes().find((c) => c.namespace === level && c.methods.some((m) => m.body.length > 0));
      if (entry === undefined) throw new Error(`fixture: no ${level} entry with a method body`);
      const src = new Reproduced().init(readFileSync(new Source().init().of(entry.name), 'utf8')).toString();
      const ts = new M2TypescriptClass().init();
      expect(new Reproduced().init(ts.create(entry).toSource()).toString(), `${entry.name} GREEN before the seed`).toBe(src);
      const drifted = entry.methods.find((m) => m.body.length > 0);
      if (drifted === undefined) throw new Error('fixture');
      drifted.body = [...drifted.body.slice(0, -1), 'void 0;', ...drifted.body.slice(-1)]; // the seed: CODE (the normalizer strips comment lines)
      expect(new Reproduced().init(ts.create(entry).toSource()).toString(), entry.name).not.toBe(src);
    }
  });

  it('every M2 class is constructed like any class — new M2X().init() — with no factory in between (AC1)', () => {
    const abstract = new M2AbstractClass().init();
    expect(abstract).toBeInstanceOf(M2AbstractClass);
    expect(abstract.isInitialized).toBe(true);
    expect(abstract.name).toBe('M2AbstractClass');
    expect(new M2TypescriptClass().init().language).toBe('TypeScript');
    expect(new M2ES2020Class().init().language).toBe('ES2020');
    expect(new M2ES2020Class().init()).not.toBeInstanceOf(M2TypescriptClass);
    expect(new M2PlantUmlClass().init().language).toBe('PlantUML');
    expect(new M2MermaidClass().init().language).toBe('Mermaid');
  });
});

describe('P2b proof (oopPO): the MOF level namespaces are rooted at the DERIVED package root — a seeded WRONG root finds nothing and is RED by name', () => {
  it('the derived root agrees with the implementation; the old bare root names no MOF level; a stray class makes PackageRoot RED by name', () => {
    const catalog = new M1Catalog().init();
    expect(root()).toBe(catalog.packageQualifiedName()); // two INDEPENDENT derivations agree — not x==x
    expect(catalog.classes().some((c) => c.namespace === `${root()}.MOF.M1`)).toBe(true);
    expect(catalog.classes().some((c) => c.namespace === 'Web4MDA.MOF.M1')).toBe(false); // the seeded wrong (old bare) root
    expect(() => new PackageRoot().init([...catalog.classes(), { name: 'Stray', namespace: 'org.elsewhere' }])).toThrow("PackageRoot: exactly ONE class's qualified name must root every namespace (rule 2, D1) — found 0");
  });
});
