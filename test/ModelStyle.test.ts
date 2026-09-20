import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Defaults } from '../src/Defaults.js';
import { FileModel } from '../src/FileModel.js';
import { ItemModel } from '../src/ItemModel.js';
import { M1Catalog } from '../src/MOF/M1/M1Catalog.js';
import { M2TypescriptClass } from '../src/MOF/M2/M2TypescriptClass.js';
import { Web4MDAModel } from '../src/Web4MDAModel.js';

/** Every .ts under a root, recursively — the surface the style rule is gated on. */
class Sources {
  private paths: string[] = [];
  constructor() {}
  init(root: string): this {
    const walk = (dir: string): void => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        if (e.isDirectory()) walk(`${dir}/${e.name}`);
        else if (e.name.endsWith('.ts')) this.paths.push(`${dir}/${e.name}`);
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
    for (const m of source.matchAll(/const (\w+) = (?:new \w+Model\(\)|super\.defaultModel\(\));\n((?:\s*\1\.\w+ = .*\n)+)/g)) out.push(m[0].split('\n')[0] ?? '');
    for (const m of source.matchAll(/Object\.assign\((\w+), /g)) if (m[1] !== 'this') out.push(m[0]); // Object.assign(this, json) IS the init mechanism
    return out;
  }
  /** A prettified init literal: `.init({` opens a line and every attribute sits on its own line. */
  blobs(source: string): string[] {
    return [...source.matchAll(/\.init\(\{ [^\n]*\}\)/g)].map((m) => m[0]);
  }
}

describe('spec/model-json.md AC5–AC7 — the generator enforces the init({ … }) style, prettified; defaults are central', () => {
  const rule = new StyleRule();

  it('AC5 — style enforced: no attribute-assignment construction anywhere in src/ or gen/ts (seed → RED)', () => {
    for (const f of [...new Sources().init('src').files, ...new Sources().init('gen/ts').files]) expect(rule.violations(readFileSync(f, 'utf8')), f).toEqual([]);
    expect(rule.violations("const c = new ClassModel();\nc.name = 'x';\nc.level = 'M1';\n")).toHaveLength(1);
    expect(rule.violations('const m1 = new ClassModel();\nObject.assign(m1, classModel);\n')).toHaveLength(1);
  });

  it('AC5 — the catalog IS init literals: every entry returns new ClassModel().init({ and nested units are init({ too; no helper assignments', () => {
    const catalog = readFileSync('src/MOF/M1/M1Catalog.ts', 'utf8');
    const entries = [...catalog.matchAll(/^  (\w+)Class\(\): ClassModel \{\n    return new ClassModel\(\)\.init\(\{\n/gm)];
    expect(entries).toHaveLength(new M1Catalog().init().classes().length);
    for (const kind of ['ImportModel', 'AttributeModel', 'MethodModel', 'ParameterModel', 'RelationshipModel', 'TypeAliasModel']) expect(catalog, kind).toContain(`new ${kind}().init({\n`);
    expect(catalog).not.toMatch(/this\.(attribute|method|getter|parameter|relationship|collection|generalization|realization|import|typeImport|typeAlias|classModel)\(/);
  });

  it('AC6 — prettified: multi-line, one attribute per line, stable key order (uuid, name, then the class\'s declared order); a one-line blob → RED', () => {
    for (const f of new Sources().init('src').files) expect(rule.blobs(readFileSync(f, 'utf8')), f).toEqual([]);
    expect(rule.blobs("new FileModel().init({ name: 'a', path: 'b' })")).toHaveLength(1);
    const catalog = readFileSync('src/MOF/M1/M1Catalog.ts', 'utf8');
    const order = ['uuid', 'name', 'level', 'language', 'isAbstract', 'isInterface', 'isEntry', 'typeParameters', 'typeArguments', 'imports', 'attributes', 'methods', 'relationships', 'typeAliases'];
    for (const entry of catalog.matchAll(/return new ClassModel\(\)\.init\(\{\n((?:      \w+: .*\n|(?:      \S.*\n))*?)    \}\);/g)) {
      const keys = [...(entry[1] ?? '').matchAll(/^      (\w+): /gm)].map((m) => m[1] ?? '');
      expect(keys.slice(0, 2)).toEqual(['uuid', 'name']);
      expect([...keys].sort((a, b) => order.indexOf(a) - order.indexOf(b))).toEqual(keys);
    }
    expect(catalog.split('\n').filter((l) => /^\s+\w+: .*,$/.test(l)).length).toBeGreaterThan(1000);
  });

  it('AC7 — central defaults: ItemModel carries no empty placeholder; Defaults is the one place; changing it changes every model relying on it', () => {
    const item = readFileSync('src/ItemModel.ts', 'utf8');
    expect(item).not.toMatch(/= '';/);
    expect(item).toContain('icon = Defaults.icon;');
    expect(item).toContain('badge = Defaults.badge;');
    expect(item).toContain('description = Defaults.description;');
    expect(item).toContain('displayName = Defaults.displayNameOf(this.name);');
    const f = new FileModel().init({ name: 'readme.md', path: 'sample/readme.md' });
    expect([f.displayName, f.icon, f.badge, f.description]).toEqual(['readme.md', Defaults.icon, Defaults.badge, Defaults.description]);
    expect(new Web4MDAModel().init({ name: 'Web4MDAModel', version: '1' }).displayName).toBe('Web4 MDA Model');
    expect(Defaults.displayNameOf('GoogleMapModel')).toBe('Google Map Model');
    const before = Defaults.icon;
    Object.defineProperty(Defaults, 'icon', { get: () => 'symbol-changed', configurable: true });
    expect(new FileModel().icon).toBe('symbol-changed');
    Object.defineProperty(Defaults, 'icon', { get: () => before, configurable: true });
    expect(new FileModel().icon).toBe(before);
    expect(Defaults.defaulted).toEqual(['uuid', 'displayName', 'icon', 'badge', 'description']);
  });

  it('AC7 — one defaults site: no other src file defines a display default; a second site → RED', () => {
    const others = new Sources().init('src').files.filter((f) => !f.endsWith('/Defaults.ts') && !f.endsWith('/ItemModel.ts') && !f.endsWith('/Web4MDAModel.ts'));
    for (const f of others) expect(readFileSync(f, 'utf8'), f).not.toMatch(/^\s+(?:override )?(icon|badge|description) = '/m);
    expect("  icon = 'symbol-x';\n").toMatch(/^\s+(?:override )?(icon|badge|description) = '/m);
    expect(new M1Catalog().init().classes().find((c) => c.name === 'Defaults')).toBeDefined();
  });

  it('AC6 — the generator reproduces the prettified style: the TS rendering of a catalog entry equals src (init literals survive the round trip)', () => {
    const catalog = new M1Catalog().init();
    const ts = M2TypescriptClass.create();
    const norm = (t: string): string => t.split('\n').filter((l) => l.trim() !== '' && !/^\s*(\/\*\*|\*|\*\/|\/\/)/.test(l)).join('\n');
    for (const name of ['Web4MDA', 'ItemModel', 'Defaults']) {
      const c = catalog.classes().find((x) => x.name === name);
      expect(c, name).toBeDefined();
      expect(norm(ts.create(c as NonNullable<typeof c>).toSource()), name).toBe(norm(readFileSync(`src/${name}.ts`, 'utf8')));
    }
    expect(new FileModel().init({ name: 'x', path: 'y' })).toBeInstanceOf(ItemModel);
  });
});
