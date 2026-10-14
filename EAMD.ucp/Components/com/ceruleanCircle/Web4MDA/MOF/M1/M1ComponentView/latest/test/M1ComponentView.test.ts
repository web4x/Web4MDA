import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../../../M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import { M1ComponentView } from '../src/ts/EAM/layer2/M1ComponentView.js';
import { PlantUmlServer } from '../../../../../PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { ComponentOracle } from './ComponentOracle.js';
import { DefinitionHomes } from './DefinitionHomes.js';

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

  it('the oracle is INDEPENDENT of the producer — proven by its import lines (oopPO 2026-10-14): neither oracle file imports M2AbstractDependency, M1Layout or M1ComponentView', () => {
    for (const file of ['ComponentOracle.ts', 'DefinitionHomes.ts']) {
      const imports = readFileSync(fileURLToPath(new URL(`./${file}`, import.meta.url)), 'utf8').split('\n').filter((l) => l.startsWith('import '));
      expect(imports.length, `${file}: has import lines`).toBeGreaterThan(0);
      expect(imports.filter((l) => /M2AbstractDependency|M1Layout|M1ComponentView/.test(l)), `${file}: imports a producer class`).toEqual([]);
    }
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
