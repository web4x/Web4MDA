import { Child } from './Child.js';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Defaults } from '../src/ts/EAM/layer2/Defaults.js';
import { FileModel } from '../src/ts/EAM/layer3/FileModel.js';
import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { ItemModel } from '../src/ts/EAM/layer3/ItemModel.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2TypescriptClass } from '../../MOF/M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { Web4MDAModel } from '../src/ts/EAM/layer3/Web4MDAModel.js';
import { Source } from './Source.js';

/** What the pipeline GENERATES (spec 12 rule 6 a) — excluded from BOTH counts: generated thinglish.ts is output, never a source. */
const GENERATOR = new M1Catalog().init();

/** The committed TypeScript sources, counted by GIT — independent of every directory walk (oopPO: a walk vs a walk is circular). */
const TRACKED_TS = {
  get count(): number {
    const n = Child.execFileSync('git', ['ls-files', '--', 'EAMD.ucp/Components/*.ts'], { encoding: 'utf8' }).split('\n').filter((l) => (l.includes('/latest/src/') || l.includes('/latest/model/')) && !GENERATOR.isGenerated(l)).length; // sources only (AC4b: tests sit beside them)
    if (n === 0) throw new Error('git ls-files found no EAMD.ucp/Components/*.ts — the independent count is itself empty');
    return n;
  },
};


/** Every .ts under a root, recursively — the surface the style rule is gated on. */
class Sources {
  private paths: string[] = [];
  constructor() {}
  init(root: string): this {
    const walk = (dir: string): void => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (e.isDirectory() && !new M1Catalog().isScratch(`${dir}/${e.name}`)) walk(`${dir}/${e.name}`);
        else if (e.name.endsWith('.ts') && !GENERATOR.isGenerated(`${dir}/`)) this.paths.push(`${dir}/${e.name}`); // generated thinglish.ts is output, not source
      }
    };
    walk(root);
    return this;
  }
  get files(): string[] {
    return this.paths;
  }
}

/** The style rule as a check: a model built by `new XModel()` or `super.defaultModel()` is never followed by attribute assignments. */
class StyleRule {
  constructor() {}
  violations(source: string): string[] {
    const out: string[] = [];
    source = this.code(source);
    for (const m of source.matchAll(/const (\w+) = (?:new \w+Model\(\)|super\.defaultModel\(\));\n((?:\s*\1\.\w+ = .*\n)+)/g)) out.push(m[0].split('\n')[0] ?? '');
    for (const m of source.matchAll(/Object\.assign\((\w+), /g)) if (m[1] !== 'this') out.push(m[0]); // Object.assign(this, json) IS the init mechanism
    return out;
  }
  /** A prettified init literal: `.init({` opens a line and every attribute sits on its own line. */
  blobs(source: string): string[] {
    return [...this.code(source).matchAll(/\.init\(\{ [^\n]*\}\)/g)].map((m) => m[0]);
  }

  /** The code without its comments — a doc example is not a construction site. */
  private code(source: string): string {
    return source.replace(/\/\*\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  }
}

describe('spec/model-json.md AC5–AC7 — the generator enforces the init({ … }) style, prettified; defaults are central', () => {
  const rule = new StyleRule();

  it('AC5 — style enforced: no attribute-assignment construction anywhere in the components\' src/ (the TypeScript they hold — never mirrored, spec 12 AC6) (seed → RED)', () => {
    const sources = new Sources().init('EAMD.ucp/Components').files.filter((f) => !f.includes('/latest/test/'));
    expect(sources.length, 'the Components scan is non-empty AND complete (vs git ls-files, an INDEPENDENT count)').toBe(TRACKED_TS.count); // guard: an emptied/wrong root cannot pass vacuously
    for (const f of sources) expect(rule.violations(readFileSync(f, 'utf8')), f).toEqual([]);
    expect(rule.violations("const c = new ClassModel();\nc.name = 'x';\nc.level = 'M1';\n")).toHaveLength(1);
    expect(rule.violations('const m1 = new ClassModel();\nObject.assign(m1, classModel);\n')).toHaveLength(1);
  });

  it('AC5 — the catalog IS init literals: every entry returns new ClassModel().init({ and nested units are init({ too; no helper assignments', () => {
    // the catalog's init literals live in M1Catalog AND in each component's model sources (spec 12 rule 4: <Owner>/latest/model/<X>Definition.ts)
    const definitions = new Sources().init('EAMD.ucp/Components').files.filter((f) => f.includes('/latest/model/'));
    const catalog = [readFileSync(new Source().init().of('M1Catalog'), 'utf8'), ...definitions.map((f) => readFileSync(f, 'utf8'))].join('\n');
    const entries = [...catalog.matchAll(/^  (?:(\w+)Class\(\)|get model\(\)): ClassModel \{\n    return new ClassModel\(\)\.init\(\{\n/gm)];
    expect(entries).toHaveLength(new M1Catalog().init().classes().length);
    // the model kinds a ClassModel NESTS — derived from the model itself: every `XModel[]`-typed attribute of ClassModel, transitively (MethodModel nests ParameterModel)
    const models = new M1Catalog().init().classes();
    const nestedIn = (name: string): string[] => (models.find((c) => c.name === name)?.attributes ?? []).map((a) => /^(\w+Model)\[\]$/.exec(a.type)?.[1] ?? '').filter((n) => n !== '');
    const nested: string[] = [];
    const walk = (name: string): void => {
      for (const n of nestedIn(name)) if (!nested.includes(n)) nested.push(n), walk(n);
    };
    walk('ClassModel');
    expect([...nested].sort()).toEqual(['AttributeModel', 'ImportModel', 'MethodModel', 'ParameterModel', 'RelationshipModel', 'TypeAliasModel']); // a pin of the derived set
    for (const kind of nested) expect(catalog, kind).toContain(`new ${kind}().init({\n`);
    expect(catalog).not.toMatch(/this\.(attribute|method|getter|parameter|relationship|collection|generalization|realization|import|typeImport|typeAlias|classModel)\(/);
  });

  it('AC6 — prettified: multi-line, one attribute per line, stable key order (uuid, name, then the class\'s declared order); a one-line blob → RED', () => {
    const scanned = new Sources().init('EAMD.ucp/Components').files.filter((f) => !f.includes('/latest/test/'));
    expect(scanned.length, 'the Components scan is non-empty AND complete (vs git ls-files, an INDEPENDENT count)').toBe(TRACKED_TS.count);
    for (const f of scanned) expect(rule.blobs(readFileSync(f, 'utf8')), f).toEqual([]);
    expect(rule.blobs("new FileModel().init({ name: 'a', path: 'b' })")).toHaveLength(1);
    const catalog = [new Source().init().of('M1Catalog'), ...new Source().init().definitions].map((f) => readFileSync(f, 'utf8')).join('\n'); // spec 12 rule 4: M1Catalog + the model sources
    const order = Object.keys(new ClassModel()); // DERIVED from the model class's declaration order (oopPO, I4), never a hand list
    for (const entry of catalog.matchAll(/return new ClassModel\(\)\.init\(\{\n((?:      \w+: .*\n|(?:      \S.*\n))*?)    \}\);/g)) {
      const keys = [...(entry[1] ?? '').matchAll(/^      (\w+): /gm)].map((m) => m[1] ?? '');
      expect(keys.slice(0, 2)).toEqual(['uuid', 'name']);
      expect([...keys].sort((a, b) => order.indexOf(a) - order.indexOf(b))).toEqual(keys);
    }
    expect(catalog.split('\n').filter((l) => /^\s+\w+: .*,$/.test(l)).length).toBeGreaterThan(1000);
  });

  it('AC7 — central defaults: ItemModel carries no empty placeholder; Defaults is the one place; changing it changes every model relying on it', () => {
    const item = readFileSync(new Source().init().of('ItemModel'), 'utf8');
    expect(item).not.toMatch(/= '';/);
    expect(item).toContain('icon = Defaults.icon;');
    expect(item).toContain('badge = Defaults.badge;');
    expect(item).toContain('description = Defaults.description;');
    expect(item).toContain('displayName = Defaults.displayNameOf(this.name);');
    const f = new FileModel().init({ name: 'readme.md' });
    expect([f.displayName, f.icon, f.badge, f.description]).toEqual(['readme.md', Defaults.icon, Defaults.badge, Defaults.description]);
    expect(new Web4MDAModel().init({ name: 'Web4MDAModel', version: '1' }).displayName).toBe('Web4 MDA'); // a class's own override wins over the derived default
    expect(new FileModel().init({ name: 'GoogleMapModel' }).displayName).toBe('Google Map Model');
    expect(Defaults.displayNameOf('GoogleMapModel')).toBe('Google Map Model');
    const before = Defaults.icon;
    Object.defineProperty(Defaults, 'icon', { get: () => 'symbol-changed', configurable: true });
    expect(new FileModel().icon).toBe('symbol-changed');
    Object.defineProperty(Defaults, 'icon', { get: () => before, configurable: true });
    expect(new FileModel().icon).toBe(before);
    expect(Defaults.defaulted).toEqual(['uuid', 'displayName', 'icon', 'badge', 'description', 'version']); // version: spec/ior.md rule 10 (R2 s1)
  });

  it('AC7 — one defaults site: no other src file defines a display default; a second site → RED', () => {
    const others = new Sources().init('EAMD.ucp/Components').files.filter((f) => !f.includes('/latest/test/')).filter((f) => !f.endsWith('/Defaults.ts') && !f.endsWith('/ItemModel.ts') && !f.endsWith('/Web4MDAModel.ts'));
    expect(others.length, 'the Components scan is non-empty AND complete (vs git ls-files, an INDEPENDENT count)').toBe(TRACKED_TS.count - 3);
    for (const f of others) expect(readFileSync(f, 'utf8'), f).not.toMatch(/^\s+(?:override )?(icon|badge|description) = '/m);
    expect("  icon = 'symbol-x';\n").toMatch(/^\s+(?:override )?(icon|badge|description) = '/m);
    expect(new M1Catalog().init().classes().find((c) => c.name === 'Defaults')).toBeDefined();
  });

  it('AC6 — the generator reproduces the prettified style: the TS rendering of a catalog entry equals src (init literals survive the round trip)', () => {
    const catalog = new M1Catalog().init();
    const ts = new M2TypescriptClass().init().resolving(catalog); // U1 S3 ruling (oopPO 2026-10-14, cond 3): imports are DERIVED from the stored dependency units - render through the catalog
    ts.within(catalog.homeLayout()); // AC4: the repo MIRRORS the layout, so the rendered import specifiers equal src's too
    const norm = (t: string): string => t.split('\n').filter((l) => l.trim() !== '' && !/^\s*(\/\*\*|\*|\*\/|\/\/)/.test(l)).join('\n');
    for (const name of ['Web4MDA', 'ItemModel', 'Defaults']) {
      const c = catalog.classes().find((x) => x.name === name);
      expect(c, name).toBeDefined();
      expect(norm(ts.create(c as NonNullable<typeof c>).toSource()), name).toBe(norm(readFileSync(new Source().init().of(name), 'utf8')));
    }
    expect(new FileModel().init({ name: 'x' })).toBeInstanceOf(ItemModel);
  });
});

describe('spec/model-json.md AC6 · key-order FAILABILITY (oopTester): the order-check catches a violation', () => {
  const order = Object.keys(new ClassModel()); // DERIVED from the model class's declaration order (oopPO, I4), never a hand list
  const keysOf = (literal: string): string[] => [...literal.matchAll(/^ *(\w+): /gm)].map((m) => m[1] ?? '');
  const uuidNameFirst = (keys: string[]): boolean => keys[0] === 'uuid' && keys[1] === 'name';
  const declaredOrder = (keys: string[]): boolean => [...keys].sort((a, b) => order.indexOf(a) - order.indexOf(b)).join(',') === keys.join(',');

  it('is failable: uuid/name NOT first is caught (seed -> RED)', () => {
    const good = keysOf('new ClassModel().init({\n  uuid: 1,\n  name: 2,\n  isAbstract: 3,\n})');
    expect(uuidNameFirst(good)).toBe(true); // GREEN baseline
    const bad = keysOf('new ClassModel().init({\n  name: 1,\n  uuid: 2,\n})'); // seed: name before uuid
    expect(uuidNameFirst(bad)).toBe(false); // -> RED
  });

  it('is failable: attributes after methods (declared-order violation) is caught (seed -> RED)', () => {
    expect(declaredOrder(['uuid', 'name', 'attributes', 'methods'])).toBe(true); // GREEN baseline
    expect(declaredOrder(['uuid', 'name', 'methods', 'attributes'])).toBe(false); // seed: methods before attributes -> RED
  });

  it('the real catalog obeys both (positive, ground truth)', () => {
    const catalog = [new Source().init().of('M1Catalog'), ...new Source().init().definitions].map((f) => readFileSync(f, 'utf8')).join('\n'); // spec 12 rule 4: M1Catalog + the model sources
    let checked = 0;
    for (const entry of catalog.matchAll(/return new ClassModel\(\)\.init\(\{\n((?:      \w+: .*\n|(?:      .*\n)*?)+?)    \}\);/g)) {
      const keys = [...(entry[1] ?? '').matchAll(/^      (\w+): /gm)].map((m) => m[1] ?? '');
      if (keys.length < 2) continue;
      expect(uuidNameFirst(keys)).toBe(true);
      expect(declaredOrder(keys)).toBe(true);
      checked += 1;
    }
    expect(checked).toBeGreaterThanOrEqual(20); // the catalog is ~32 literals
  });
});
