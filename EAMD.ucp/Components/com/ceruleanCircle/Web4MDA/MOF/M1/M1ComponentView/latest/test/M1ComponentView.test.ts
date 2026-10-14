import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../../../M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { M1ComponentView } from '../src/ts/EAM/layer2/M1ComponentView.js';
import { PlantUmlServer } from '../../../../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import type { ClassModel } from '../../../../../latest/src/ts/EAM/layer3/ClassModel.js';

/**
 * The OWNERSHIP oracle, independent of the producer's lift (`M1Layout.ownerOf`): where each class's model source SITS —
 * `<Owner>/latest/model/<Class>Definition.ts` (spec 12 rule 4: one file per class, in its owning component's `model/`).
 * A component is a class that sits in its OWN folder. Read from the disk layout, never from the producer.
 * Lives INSIDE this test file (its only user, oopPO ruling d); node only, no model, no producer, proven from its own source text.
 */
class DefinitionHomes {
  private modelFolders = new Map<string, string>();
  private sourceFolders = new Map<string, string>();
  private root = '';
  constructor() {}
  init(root: string): this {
    this.root = root.replace(/\/$/, '');
    this.walk(this.root);
    return this;
  }
  /**
   * The component a class belongs to: the NEAREST enclosing folder that is itself a component (a class sitting in its own
   * folder), walking up from where its model sits (`<F>/latest/model/<C>Definition.ts`, or for a class whose model is not
   * a Definition file — M1Catalog — where its held source sits, `<F>/latest/src/ts/EAM/layerN/<C>.ts`); the root is the Package.
   */
  ownerOf(name: string): string | undefined {
    const folder = this.modelFolders.get(name) ?? this.sourceFolders.get(name);
    if (folder === undefined) return undefined;
    for (let f = folder; ; f = dirname(f)) {
      if (f === this.root || f.length <= this.root.length) return basename(this.root);
      if (this.sitsInOwnFolder(basename(f))) return basename(f);
    }
  }
  isComponent(name: string): boolean {
    return this.ownerOf(name) === name;
  }
  /** The Package: the root folder's own class. */
  get package(): string {
    return basename(this.root);
  }
  get components(): string[] {
    return [...new Set([...this.modelFolders.keys(), ...this.sourceFolders.keys()])].filter((c) => this.isComponent(c)).sort();
  }
  folderOf(component: string): string {
    if (component === basename(this.root)) return this.root;
    const f = this.modelFolders.get(component) ?? this.sourceFolders.get(component);
    if (f === undefined || basename(f) !== component) throw new Error(`DefinitionHomes: '${component}' has no component folder`);
    return f;
  }
  private sitsInOwnFolder(name: string): boolean {
    const f = this.modelFolders.get(name) ?? this.sourceFolders.get(name);
    return f !== undefined && basename(f) === name;
  }
  private walk(dir: string): void {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, e.name);
      if (e.isDirectory()) {
        if (['node_modules', 'gen', 'Scenario', '.git', 'test', 'scenarios'].includes(e.name)) continue;
        if (basename(dir) === 'src' && e.name !== 'ts') continue; // of src/ only the HELD language
        this.walk(path);
      } else if (e.name.endsWith('Definition.ts') && dir.endsWith(join('latest', 'model'))) {
        this.modelFolders.set(e.name.replace(/Definition\.ts$/, ''), dirname(dirname(dir)));
      } else if (e.name.endsWith('.ts') && dir.includes(join('latest', 'src', 'ts', 'EAM'))) {
        this.sourceFolders.set(e.name.replace(/\.ts$/, ''), dir.slice(0, dir.indexOf(join('latest', 'src', 'ts')) - 1));
      }
    }
  }
}

/**
 * The five node sets recomputed from the RAW model + the disk homes — never through M1ComponentView (gate rule: independent oracle).
 * EDGES come from the RAW STORED dependency relationships (`kind === 'dependency'`) — since U1 S3 the only place a dependency
 * lives; the authored imports this oracle once read no longer exist (oopPO ruling 2026-10-14). A target is resolved by THIS
 * class itself: the unit of that name, else the unit declaring it as a type alias. Ownership comes from the disk homes.
 * Lives INSIDE this test file (its only user, oopPO ruling d); its INDEPENDENCE is proven from its own source text (test below).
 */
class ComponentOracle {
  private classes: ClassModel[] = [];
  private homes = new DefinitionHomes();
  constructor() {}
  init(catalog: M1Catalog, homes: DefinitionHomes): this {
    this.classes = [...catalog.classes(), catalog.placedModel()];
    this.homes = homes;
    return this;
  }
  units(centre: string): string[] {
    return this.classes.filter((c) => this.homes.ownerOf(c.name) === centre).map((c) => c.name).sort();
  }
  above(centre: string): string[] {
    const found = new Set<string>();
    const todo = [centre];
    for (let n = todo.pop(); n !== undefined; n = todo.pop()) {
      const c = this.named(n);
      if (c === undefined) continue;
      for (const up of [c.superclass, ...c.interfaces].map((t) => this.bare(t)).filter((t) => t !== '')) {
        if (up === centre || found.has(up) || this.named(up) === undefined) continue;
        found.add(up);
        todo.push(up);
      }
    }
    return [...found].sort();
  }
  left(centre: string): string[] {
    const units = new Set(this.units(centre));
    const used = this.classes.filter((c) => units.has(c.name)).flatMap((c) => this.dependenciesOf(c));
    return this.lifted(used, centre);
  }
  right(centre: string): string[] {
    const units = new Set(this.units(centre));
    const users = this.classes.filter((c) => this.dependenciesOf(c).some((d) => units.has(d))).map((c) => c.name);
    return this.lifted(users, centre);
  }
  below(centre: string): string[] {
    return this.classes.filter((c) => this.bare(c.superclass) === centre).map((c) => c.name).sort();
  }
  /** The units a class depends on: its RAW stored dependency relationships, each target resolved to its declaring unit; never itself. */
  private dependenciesOf(c: ClassModel): string[] {
    return c.relationships
      .filter((r) => r.kind === 'dependency')
      .map((r) => this.declarerOf(r.target))
      .filter((d): d is string => d !== undefined && d !== c.name);
  }
  private declarerOf(target: string): string | undefined {
    return this.named(target)?.name ?? this.classes.find((u) => u.typeAliases.some((t) => t.name === target))?.name;
  }
  private lifted(names: string[], centre: string): string[] {
    const owners = names.filter((n) => this.named(n) !== undefined).map((n) => this.homes.ownerOf(n) ?? `<no home: ${n}>`);
    return [...new Set(owners)].filter((o) => o !== centre).sort();
  }
  private named(name: string): ClassModel | undefined {
    return this.classes.find((c) => c.name === name);
  }
  private bare(type: string): string {
    return type.replace(/<.*>$/, '');
  }
}

describe('M1ComponentView — U3b: one component diagram per UcpComponent, every set against an independent oracle', () => {
  const root = fileURLToPath(new URL('../../../../../', import.meta.url));
  const homes = new DefinitionHomes().init(root);
  let catalog = new M1Catalog();
  let layout: M1Layout | undefined = undefined;
  let oracle = new ComponentOracle();
  const views = new Map<string, M1ComponentView>();
  const sorted = (names: string[]): string[] => [...names].sort();

  beforeAll(async () => {
    await M1Catalog.load();
    catalog = new M1Catalog().init();
    await M1Layout.load(catalog);
    const l = catalog.homeLayout('');
    layout = l;
    oracle = new ComponentOracle().init(catalog, homes);
    for (const c of [...catalog.classes(), catalog.placedModel()].filter((k) => new M1ComponentView().isComponent(k, l))) {
      views.set(c.name, new M1ComponentView().init({ name: c.name, level: '', language: '', namespace: '' }).fromModel(catalog, l));
    }
  }, 120_000);

  it('one .component.puml per component (the Package included) — the list derived from isComponent equals the disk oracle; each file is the CURRENT rendering', () => {
    const produced = sorted([...views.keys()]);
    const onDisk = homes.components;
    expect({ onlyProduced: produced.filter((c) => !onDisk.includes(c)), onlyOnDisk: onDisk.filter((c) => !produced.includes(c)) }, 'components (isComponent) == components (disk homes)').toEqual({ onlyProduced: [], onlyOnDisk: [] });
    expect(produced, 'the Package is a component too (oopPO ruling d)').toContain(homes.package);
    for (const [name, view] of views) {
      const puml = join(homes.folderOf(name), 'latest', 'src', 'puml', `${name}.component.puml`);
      expect(existsSync(puml), `${name}.component.puml exists`).toBe(true);
      expect(readFileSync(puml, 'utf8'), `${name}.component.puml is the current rendering (regenerate)`).toBe(view.toSource());
    }
  });

  it('every .component.svg is rendered — EXACTLY ONE visible named skip: the Package (HTTP 414 server URL limit); any other missing SVG is RED by name', async () => {
    const skipped: string[] = [];
    for (const name of views.keys()) {
      const svg = join(homes.folderOf(name), 'latest', 'src', 'svg', `${name}.component.svg`);
      if (!existsSync(svg)) {
        skipped.push(name);
        continue;
      }
      const text = readFileSync(svg, 'utf8');
      expect(text.startsWith('<svg') && text.includes(name), `${name}.component.svg is a rendered SVG of the component`).toBe(true);
    }
    expect(skipped, `SVG skips (only the Package may be skipped, HTTP 414): ${skipped.join(', ')}`).toEqual([homes.package]);
    console.log(`M1ComponentView SVG: CHECKED ${views.size - skipped.length} / SKIPPED ${skipped.length} (${skipped.join(', ')}: HTTP 414 server URL limit) / TOTAL ${views.size}`);
    const server = new PlantUmlServer().init();
    const pkg = views.get(homes.package);
    if (!(await server.isReachable()) || pkg === undefined) {
      console.log(`M1ComponentView SVG: no PlantUML server at ${server.url} — the 414 reason of the Package skip NOT re-proven (visible skip)`);
      return;
    }
    await expect(server.svg(pkg.toSource()), 'the Package skip is REAL: its diagram exceeds the server URL limit').rejects.toThrow(/answered 414/);
  }, 120_000);

  it('CENTRE: the component is in its own boundary with exactly the units it owns on disk', () => {
    for (const [name, view] of views) {
      expect(view.units, `${name}: centre units`).toContain(name);
      expect(sorted(view.units), `${name}: units == the classes whose model sits in ${name}`).toEqual(oracle.units(name));
    }
  });

  it('ABOVE == the full inheritance chain to the top + every interface realised along it', () => {
    for (const [name, view] of views) expect(sorted(view.above), `${name}: ABOVE`).toEqual(oracle.above(name));
  });

  it('the oracle is INDEPENDENT of the producer — proven by its own SOURCE (oopPO 2026-10-14, ruling d: the oracle classes live INSIDE this test file): neither oracle class references M2AbstractDependency, M1Layout or M1ComponentView', () => {
    for (const oracleClass of [ComponentOracle, DefinitionHomes]) {
      const source = oracleClass.toString();
      expect(source.startsWith(`class ${oracleClass.name}`), `${oracleClass.name}: its source is read`).toBe(true);
      expect(source.match(/M2AbstractDependency|M1Layout|M1ComponentView/g) ?? [], `${oracleClass.name}: references a producer class`).toEqual([]);
    }
    expect(ComponentOracle.toString(), 'the scan sees real code: the oracle uses its homes').toContain('DefinitionHomes');
  });

  it('LEFT == the COMPONENTS our units depend on (lifted), never ourselves', () => {
    for (const [name, view] of views) expect(sorted(view.left), `${name}: LEFT`).toEqual(oracle.left(name));
  });

  it('RIGHT == the COMPONENTS whose units depend on ours (the same lift), never ourselves', () => {
    for (const [name, view] of views) expect(sorted(view.right), `${name}: RIGHT`).toEqual(oracle.right(name));
  });

  it('BELOW == the DIRECT subclasses only — a grandchild there is RED', () => {
    for (const [name, view] of views) {
      expect(sorted(view.below), `${name}: BELOW == direct subclasses only`).toEqual(oracle.below(name));
      for (const sub of view.below) expect(catalog.classNamed(sub).superclass.replace(/<.*>$/, ''), `${name}: BELOW member ${sub} is a DIRECT subclass`).toBe(name);
    }
  });

  it('every node on the LEFT and RIGHT is a COMPONENT — a plain class there is RED by name', () => {
    for (const [name, view] of views) {
      for (const side of [...view.left, ...view.right]) expect(homes.isComponent(side), `${name}: side node '${side}' is a COMPONENT`).toBe(true);
    }
  });

  it('refuses a centre that is not a component (only a UcpComponent gets a component diagram)', () => {
    const plain = catalog.classes().find((c) => !homes.isComponent(c.name));
    expect(plain, 'the model has a plain (owned) class to probe with').toBeDefined();
    const l = layout;
    if (plain === undefined || l === undefined) return;
    expect(() => new M1ComponentView().init({ name: plain.name, level: '', language: '', namespace: '' }).fromModel(catalog, l)).toThrow(/is not a component/);
  });
});
