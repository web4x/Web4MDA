// vitest-solo: AC6 layout conformance walks + loads EVERY catalogued class — contention-sensitive (oopTester timeout-class-c41c2a8)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { Interface } from '../../../../../latest/src/ts/EAM/layer2/Interface.js';
import { Model } from '../../../../../latest/src/ts/EAM/layer3/Model.js';
import { M1Catalog } from '../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../src/ts/EAM/layer2/M1Layout.js';
import { M1ComponentView } from '../../../M1ComponentView/latest/src/ts/EAM/layer2/M1ComponentView.js';
import { UcpComponent } from '../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { UcpUnit } from '../../../../../latest/src/ts/EAM/layer2/UcpUnit.js';
import { View } from '../../../../../latest/src/ts/EAM/layer3/View.js';
import { Process } from '../../../../../latest/src/ts/EAM/layer3/Process.js';
import { RadicalOopGate } from '../../../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { Source } from '../../../../../latest/test/Source.js';
import { PureLayout } from '../../../../../latest/test/PureLayout.js';

// pure Thinglish (.thing) layout: ONE owner of the derivation (oopTester's PureLayout, from the MODEL, never the renderer) —
// plan 2026-10-03: every class its own file, every model an interface (nothing inlined, nothing renamed)
const pure = new PureLayout().init(new M1Catalog().init().classes());
const thing = (n: string, isInterface: boolean): string[] => {
  const c = pure.named(n);
  return [`${n}.${isInterface || (c !== undefined && pure.isInterfaceType(c)) ? 'interface' : 'class'}.thing`];
};

type Ctor = (abstract new () => object) & { implements?: Array<typeof Interface>; typeArguments?: Record<string, Array<abstract new () => object>> };

/**
 * The AC6 ORACLE — where each class MUST be, derived from rules 4–6 by a DIFFERENT method than M1Layout: M1Layout
 * reads the catalog's DATA (generalizations, typeArguments), this reads the loaded CLASSES (prototype chains,
 * `static implements`, `typeArguments`). Two independent derivations must agree; neither grades itself.
 */
class LayoutOracle {
  private ctors: Map<string, Ctor> = new Map();
  constructor() {}
  private declared: Map<string, { unit: string; namespace: string; isAbstract: boolean }> = new Map();
  private qualified = '';
  async init(classes: Array<{ name: string; sourceUnit(packageQualifiedName: string): string; namespace: string; isAbstract: boolean }>, packageQualifiedName: string): Promise<this> {
    this.qualified = packageQualifiedName;
    for (const c of classes) {
      const ctor = ((await import(pathToFileURL(new Source().init().of(c.name)).href)) as Record<string, Ctor | undefined>)[c.name];
      if (ctor === undefined) throw new Error(`LayoutOracle: ${new Source().init().of(c.name)} exports no ${c.name}`);
      this.ctors.set(c.name, ctor);
      this.declared.set(c.name, { unit: c.sourceUnit(packageQualifiedName), namespace: c.namespace, isAbstract: c.isAbstract }); // DECLARED data, not layout logic
    }
    return this;
  }
  private is(n: string, ancestor: Ctor): boolean {
    const c = this.ctors.get(n);
    return c !== undefined && c !== ancestor && c.prototype instanceof ancestor;
  }
  /**
   * An interface, read from the RUNTIME: it descends Interface and is NOT a unit implementation. Since UcpUnit extends
   * File (Tron 2026-09-30) every component also descends Interface (through File → Tree), so "descends Interface"
   * alone would call every component an interface; UcpUnit and below are classes, whatever interface they extend.
   */
  private isInterface(n: string): boolean {
    return this.is(n, Interface) && n !== 'UcpUnit' && !this.is(n, UcpUnit);
  }
  private implementsOf(n: string): Array<typeof Interface> {
    const all: Array<typeof Interface> = [];
    for (let c: Ctor | undefined = this.ctors.get(n); c !== undefined && c !== Object; c = Object.getPrototypeOf(c) as Ctor | undefined) {
      if (Object.prototype.hasOwnProperty.call(c, 'implements')) all.push(...(c.implements ?? []));
      if (Object.getPrototypeOf(c) === Function.prototype) break;
    }
    return all;
  }
  layer(n: string): string {
    if (this.isInterface(n) || this.is(n, Model) || n === 'Model') return 'layer3';
    if (this.implementsOf(n).includes(View)) return 'layer5';
    if (this.implementsOf(n).includes(Process)) return 'layer4'; // oopPO ruling a935551: implements Process = layer 4
    return 'layer2';
  }
  /**
   * Where a class's HELD source physically lives: the component directory above `latest/src/ts` ('Web4MDA' for the
   * Package). Evidence INDEPENDENT of the model's containedBy relationship, which M1Layout reads (plan 2026-10-01 MA3).
   */
  private homes: Map<string, string> = new Map();
  private home(n: string): string {
    const known = this.homes.get(n);
    if (known !== undefined) return known;
    const home = /\/([^/]+)\/latest\/src\/ts\//.exec(new Source().init().of(n))?.[1] ?? 'Web4MDA'; // one tree walk per class, remembered
    this.homes.set(n, home);
    return home;
  }
  /** A UNIT: any class whose HELD source lives in ANOTHER component's src — it lives in that component, it is not one (plan 2026-10-01 M3: FileServerModel). */
  private unitHome(n: string): string {
    const home = this.home(n);
    // ruling 4 (Tron 2026-10-05, eamd-ucp rule 3's ONE exception): a `latest` directly inside a plain NAMESPACE (a folder that is
    // no class — e.g. MOF/M3 for M3Element) is the HOME of Package units, NOT a holding component -> a Package unit, placed by
    // files() at its own namespace folder. Only a directory that IS a class holds units.
    return home !== n && home !== 'Web4MDA' && this.ctors.has(home) ? home : '';
  }
  private components(): string[] {
    return [...this.ctors.keys()].filter((k) => k !== 'Web4MDA' && this.declared.get(k)?.isAbstract !== true && this.is(k, UcpComponent as unknown as Ctor) && this.unitHome(k) === '');
  }
  /** The concrete components whose RUNTIME `typeArguments.UcpComponent[0]` IS the class (its binders). */
  bindersOf(n: string): string[] {
    return this.components().filter((k) => (this.ctors.get(k)?.typeArguments?.['UcpComponent']?.[0] as { name?: string } | undefined)?.name === n);
  }
  /** Whether a class's place comes from where its HELD source sits (a unit of another component) — the binding rule never applies to it. */
  isHeldUnit(n: string): boolean {
    return this.unitHome(n) !== '';
  }
  owner(n: string): string {
    if (n === 'Web4MDA') return 'Web4MDA';
    if (this.unitHome(n) !== '') return this.unitHome(n);
    const components = this.components();
    if (components.includes(n)) return n;
    const binders = this.bindersOf(n);
    // eamd-ucp rule 6 (oopPO FORK 3 (a), 2026-10-12): a SOLE binder owns its model only when it is also the model's ONLY USER —
    // a model used by several classes is shared and lives in the Package. Users come from the oracle's OWN facts (the CODE's imports),
    // never M1Layout.ownsModel nor the catalog's declared imports (the generator's inputs).
    if (binders.length === 1 && binders[0] !== undefined && this.users(n).join() === binders[0]) return binders[0];
    const realisers = [...this.ctors.keys()].filter((k) => Object.prototype.hasOwnProperty.call(this.ctors.get(k), 'implements') && (this.ctors.get(k)?.implements ?? []).some((i) => i.name === n));
    if (this.isInterface(n) && realisers.length === 1 && realisers[0] !== undefined && components.includes(realisers[0])) return realisers[0];
    return 'Web4MDA';
  }
  /**
   * WHO USES a class, read from the CODE: every loaded class whose HELD source imports it (value or `import type`) from its own
   * module (`…/<n>.js`). Independent of M1Layout and of the catalog's declared imports; a seeded user is added on top.
   */
  private usedBy: Map<string, string[]> | undefined = undefined;
  private seeded: Map<string, string[]> = new Map();
  users(n: string): string[] {
    const seeded = this.seeded.get(n);
    if (seeded !== undefined) return [...seeded].sort();
    if (this.usedBy === undefined) {
      const index = new Map<string, string[]>(); // ONE read per class: the reverse index of every import
      for (const k of this.ctors.keys())
        for (const m of readFileSync(new Source().init().of(k), 'utf8').matchAll(/^import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*'([^']+)';?/gm))
          for (const s of (m[1] ?? '').split(',')) {
            const name = s.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0] ?? '';
            if (name !== '' && name !== k && (m[2] ?? '').endsWith(`/${name}.js`)) index.set(name, [...(index.get(name) ?? []), k]);
          }
      this.usedBy = index;
    }
    return [...new Set(this.usedBy.get(n) ?? [])].sort();
  }
  /** Failability seam: replace a model's users (the seed of "a sole binder with a SECOND user"). */
  seedUsers(model: string, users: string[]): this {
    this.seeded.set(model, users);
    return this;
  }
  files(n: string, isInterface: boolean): string[] {
    const base = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'; // the repository's component tree (spec 12 rule 6 (a)); a component sits BESIDE the Package's Version (rule 4)
    const owner = this.owner(n);
    // eamd-ucp rule 2 (Tron 2026-10-05, "every namespace maps to a folder"): a Package unit sits in its OWN namespace folder (its
    // Version there), a held unit in its holder's — the old "Package unit at the Package root" rule is retired (class (a))
    const home = owner === 'Web4MDA' ? n : owner;
    const ns = new RelativeNamespace().init(this.declared.get(home)?.namespace ?? '', this.qualified, home).below.map((x) => `${x}/`).join('');
    const at = (dir: string, file: string): string => `${base}/${owner === 'Web4MDA' ? `${ns}latest/` : `${ns}${owner}/latest/`}src/${dir}/EAM/${this.layer(n)}/${file}`;
    const kind = isInterface ? 'interface' : 'class';
    return [at('ts', `${n}.ts`), at('js', `${n}.js`), at('thinglish.ts', `${n}.${kind}.ts`), at('thinglish.js', `${n}.${kind}.js`), at('puml', `${n}.puml`), at('svg', `${n}.svg`), at('mmd', `${n}.mmd`), ...thing(n, isInterface).map((f) => at('thinglish', f))];
  }
}

/** Every file under a directory, recursively. */
class Tree {
  private paths: string[] = [];
  constructor() {}
  init(dir: string): this {
    const walk = (d: string): void => {
      for (const e of readdirSync(d, { withFileTypes: true })) if (!new M1Catalog().isScratch(`${d}/${e.name}`)) (e.isDirectory() ? walk : (p: string) => this.paths.push(p))(`${d}/${e.name}`);
    };
    if (existsSync(dir)) walk(dir);
    return this;
  }
  get files(): string[] {
    return [...this.paths].sort();
  }
}

/** Every relative import specifier of a generated module, and whether it resolves to an existing layout file. */
class Imports {
  constructor() {}
  unresolved(file: string, text: string): string[] {
    const out: string[] = [];
    // an IMPORT STATEMENT (a line beginning import/export, or the `} from` closing a wrapped one) — never import-shaped text
    // inside a comment or a template (a component's doc comment may show `./X.js`; generated files carry no comments)
    for (const m of text.matchAll(/^(?:(?:import|export)\b|\})[^\n]*? from '(\.{1,2}\/[^']+)';?$/gm)) {
      const spec = m[1] ?? '';
      const target = join(dirname(file), spec);
      const tsTwin = target.replace(/\.js$/, '.ts'); // a TS module imports its sibling by the RUNTIME name (.js)
      if (!existsSync(target) && !existsSync(tsTwin)) out.push(`${file}: ${spec}`);
    }
    return out;
  }
}

/** I4c (Tron, DRY) + P2a: `ClassModel.namespace` is rooted at the package QUALIFIED name (`M1Catalog.packageQualifiedName()`),
 *  never empty. The independent oracle derives folder segments BELOW the Package by dropping ALL that root's segments — never one by assumption. */
class RelativeNamespace {
  private segments: string[] = [];
  constructor() {}
  init(namespace: string, root: string, of: string = ''): this {
    const s = namespace.split('.');
    const r = root.split('.');
    if (of !== '' && `${namespace}.${of}` === root) {
      this.segments = []; // rule 7a: the PACKAGE sits AT the root it defines — no segments below it
      return this;
    }
    if (namespace === '' || s.slice(0, r.length).join('.') !== root) throw new Error(`oracle: namespace '${namespace}' of '${of}' is not rooted at '${root}' (I4c, P2a)`);
    this.segments = s.slice(r.length);
    return this;
  }
  /** The folder segments below the Package: ['MOF', 'M3'] for 'Web4MDA.MOF.M3'; [] for the package root itself. */
  get below(): string[] {
    return this.segments;
  }
}

/**
 * AC6 (oopPO 2026-10-14, anchor 07e6c764): the per-component diagrams the layout must hold, DERIVED from the SAME model
 * M1ComponentView renders — its `isComponent` selection over the same classes, placed by the layout's `componentFolder`,
 * exactly as `M1ComponentView.generateAll` writes them. ONE source, never a hand list; nothing exempted.
 */
class ComponentDiagrams {
  private expected: string[] = [];
  private packageDiagram = '';
  constructor() {}
  async init(catalog: M1Catalog): Promise<this> {
    await M1Layout.load(catalog); // the SAME loaded layout generateAll renders with
    const layout = catalog.homeLayout('');
    const view = new M1ComponentView();
    const at = (p: string): string => (isAbsolute(p) ? relative(process.cwd(), p) : p);
    for (const c of [...catalog.classes(), catalog.placedModel()].filter((m) => view.isComponent(m, layout)))
      for (const language of ['puml', 'svg']) {
        const file = `${at(layout.componentFolder(c.name, 'src', language).path)}/${c.name}.component.${language}`;
        this.expected.push(file);
        if (language === 'svg' && c.name === layout.packageName) this.packageDiagram = file; // the Package's own diagram, BY NAME (the layout's package)
      }
    this.expected.sort();
    return this;
  }
  /** The ONE SVG ruled absent (oopPO ruling d, literal): the Web4MDA PACKAGE diagram — a VISIBLE NAMED HTTP 414 skip. */
  get packageSvg(): string {
    return this.packageDiagram;
  }
  /** Rendered components whose `.component.svg` is absent. Ruling d: this set must be EXACTLY [packageSvg] — any other absence is RED. */
  missingSvg(onDisk: string[]): string[] {
    return this.expected.filter((f) => f.endsWith('.component.svg') && !onDisk.includes(f));
  }
  isDiagram(f: string): boolean {
    return /\.component\.(puml|svg)$/.test(f);
  }
  get all(): string[] {
    return [...this.expected];
  }
  /** Diagrams on disk the model does NOT produce — the hazard this gate names (failable: seed one, it is named). */
  unexplained(onDisk: string[]): string[] {
    return onDisk.filter((f) => !this.expected.includes(f));
  }
  /** Components the model renders whose `.component.puml` is absent — every one must be present, the Package's included. */
  missing(onDisk: string[]): string[] {
    return this.expected.filter((f) => f.endsWith('.component.puml') && !onDisk.includes(f));
  }
}

describe('EAMD.ucp layout — increment 3 (spec/eamd-ucp.md AC5–AC7, rules 4–8)', () => {
  const catalog = new M1Catalog().init();
  const classes = catalog.classes();
  const placedUnits = [catalog.placedModel()]; // the placed MOF unit(s) (Tron d2cf919, design (a)): layout modules like any other
  const units = [...classes, ...placedUnits].length; // DERIVED from the models, never a hand +1
  // spec 12 rule 6 (a): EVERY generated language lives in its component (EAMD.ucp/Components/…/latest/src/<language>) (inc 6 C3+C4)
  const generated = new Tree().init('EAMD.ucp/Components').files.filter((f) => catalog.isGenerated(f));
  const held = catalog.heldLanguage.directory; // what the components HOLD (their own src/ts): never generated (spec 12 AC6)
  const modules = generated.filter((f) => /\/src\/(js|ts|thinglish\.js|thinglish\.ts)\/EAM\//.test(f));

  it('M1Layout has the radical-OOP shape', () => {
    expect(new RadicalOopGate().init().check(M1Layout)).toEqual([]);
  });

  it('P6 — the containerOf memo is correct BY CONSTRUCTION under move(): a moved class asks under its NEW namespace and the SAME layout re-derives its place (namespace-keyed, never name-keyed — seeded name-keyed: RED)', () => {
    const layout = catalog.homeLayout('');
    const subject = classes.find((c) => layout.containerOf(c) !== '');
    expect(subject, 'a class packaged in a component exists').toBeDefined();
    if (subject === undefined) return;
    const before = layout.containerOf(subject); // memoised under the OLD namespace
    const target = classes.find((c) => layout.ownerOf(c) === c.name && c.name !== layout.packageName && c.name !== subject.name && c.name !== before);
    expect(target, 'another component to move into exists').toBeDefined();
    if (target === undefined) return;
    const moved = catalog.classes().find((c) => c.name === subject.name); // a FRESH derived copy — nothing persisted
    if (moved === undefined) throw new Error(`no fresh copy of ${subject.name}`);
    moved.namespace = `${target.namespace}.${target.name}`; // move()'s ONE location fact (UcpComponent.move)
    expect(layout.containerOf(moved), `the SAME layout re-derives the moved ${subject.name}: packaged in ${target.name}, not the memoised ${before}`).toBe(target.name);
    expect(layout.containerOf(subject), 'the unmoved model still answers its own place').toBe(before);
  });

  it('AC6 — layout conformance: the class files generated == the set an INDEPENDENT oracle derives from rules 4–6; CHECKED/SKIPPED/TOTAL reported', async () => {
    const oracle = await new LayoutOracle().init([...classes, catalog.placedModel()], catalog.packageQualifiedName()); // the placed unit's folder is derived like any component's
    // + the ONE placed MOF unit (design (a)): the oracle derives its folder like any component's; placed in the CODE languages only
    const notHeld = (f: string): boolean => !f.includes(`/src/${held}/`); // the held language is the components' own src, never a generated file
    const placed = oracle.files('M1Catalog', false).filter((f) => /\/src\/(ts|js|thinglish\.ts|thinglish\.js)\//.test(f)).filter(notHeld);
    expect(placed).toHaveLength(3);
    const expected = [...classes.flatMap((c) => oracle.files(c.name, c.isInterface)), ...placed].filter(notHeld).sort();
    expect(generated.filter((f) => !notHeld(f)), `the held ${held} is never GENERATED`).toEqual([]);
    const classFiles = generated.filter((f) => /\/src\/[^/]+\/EAM\/layer\d\//.test(f) && !/\/src\/oosh\//.test(f));
    // the per-component diagrams: CHECKED against the set the SAME model M1ComponentView renders derives (oopPO AC6, 2026-10-14)
    const diagrams = await new ComponentDiagrams().init(catalog);
    const componentFiles = generated.filter((f) => diagrams.isDiagram(f));
    expect(diagrams.all.filter((f) => f.endsWith('.component.puml')).length, 'derived, not vacuous: the model renders component diagrams').toBeGreaterThan(0);
    expect(diagrams.unexplained(componentFiles), 'every .component diagram is one the model M1ComponentView renders produces').toEqual([]);
    expect(diagrams.missing(componentFiles), 'every component the model renders has its .component.puml').toEqual([]);
    expect(diagrams.packageSvg, 'the Package\'s own diagram is among those the model renders').not.toBe('');
    expect(diagrams.missingSvg(componentFiles), 'ruling d: EXACTLY ONE svg absent — the Web4MDA PACKAGE diagram (visible named HTTP 414 skip); every OTHER component\'s .svg present').toEqual([diagrams.packageSvg]);
    const diagramReport = { CHECKED: componentFiles.length, SKIPPED: diagrams.missingSvg(componentFiles).length, TOTAL: diagrams.all.length };
    console.log(`AC6 component diagrams: CHECKED ${diagramReport.CHECKED} / SKIPPED ${diagramReport.SKIPPED} (${diagrams.missingSvg(componentFiles).join(', ')}) / TOTAL ${diagramReport.TOTAL}`);
    expect(diagramReport).toEqual({ CHECKED: diagrams.all.length - 1, SKIPPED: 1, TOTAL: diagrams.all.length });
    const skipped = generated.filter((f) => !classFiles.includes(f) && !componentFiles.includes(f)); // package diagrams, the M0 sample, the OOSH target — not class units
    expect([...classFiles].sort()).toEqual(expected);
    const report = { CHECKED: classFiles.length + componentFiles.length, SKIPPED: skipped.length, TOTAL: generated.length };
    expect(report).toEqual({ CHECKED: expected.length + componentFiles.length, SKIPPED: skipped.length, TOTAL: expected.length + componentFiles.length + skipped.length });
    // oopTester Step B: the per-class count is DERIVED from the GENERATOR (its home directories minus the two that hold no
    // class units — oosh, sample: the same two the SKIPPED rule below names) and must MATCH the independent oracle — a
    // language added to one side only is RED (two sources, never a hand ×N).
    const perClass = catalog.homeDirectories.filter((d) => !['oosh', 'sample'].includes(d)).length;
    expect(oracle.files('M1Catalog', false).filter(notHeld), 'the independent oracle names one file per generated class-unit home').toHaveLength(perClass);
    expect(expected.length, 'derived, not vacuous: every class in every generated language + the placed unit (nothing inlined, plan 2026-10-03)').toBe(classes.length * perClass + placed.length);
    expect(skipped.every((f) => /\/latest\/src\/(puml|svg)\/Web4MDA-[\w-]+\.(puml|svg)$|\/latest\/src\/sample\/|\/latest\/src\/oosh\/EAM\/layer\d\/\w+$/.test(f)), skipped.join('\n')).toBe(true);
  }, 10000);

  it('AC6 oracle — eamd-ucp rule 6 users condition (oopPO FORK 3 (a)): a SOLE binder owns its model ONLY as its ONLY user; a model with MANY users is shared → the Package (seed a second user → Package)', async () => {
    const oracle = await new LayoutOracle().init([...classes, catalog.placedModel()], catalog.packageQualifiedName());
    const bound = classes.filter((c) => !oracle.isHeldUnit(c.name) && oracle.bindersOf(c.name).length === 1); // DERIVED: every model with a SOLE binder
    expect(bound.length, 'sole-binder models exist — the rule is exercised, never vacuous').toBeGreaterThan(0);
    const owned = bound.filter((c) => oracle.owner(c.name) !== 'Web4MDA');
    const shared = bound.filter((c) => oracle.owner(c.name) === 'Web4MDA');
    for (const c of owned) expect(oracle.users(c.name), `${c.name} is owned: its sole binder is its ONLY user`).toEqual(oracle.bindersOf(c.name));
    for (const c of shared) expect(oracle.users(c.name).length, `${c.name} is shared: more than its binder uses it`).toBeGreaterThan(1);
    // SEED by contrast on ONE real sole-binder model: the users condition DECIDES — sole user → its binder; + a SECOND user → the Package
    const victim = bound[0]?.name ?? '';
    const binder = oracle.bindersOf(victim)[0] ?? '';
    const second = classes.find((c) => c.name !== victim && c.name !== binder)?.name ?? '';
    expect(oracle.seedUsers(victim, [binder]).owner(victim), `seed: ${victim} used ONLY by its sole binder → owned by ${binder}`).toBe(binder);
    expect(oracle.seedUsers(victim, [binder, second]).owner(victim), `seed: ${victim}'s sole binder ${binder} + a SECOND user ${second} → shared → Package`).toBe('Web4MDA');
    console.log(`AC6 rule-6 users: ${bound.length} sole-binder models = ${owned.length} owned + ${shared.length} shared (${shared.map((c) => c.name).join(', ')})`);
  });

  it('D1 — every concrete component CAN carry its own name (it has a model): probed with a DISTINCT name that must read back — none may fail', async () => {
    const modelless: string[] = [];
    let concrete = 0;
    for (const c of classes.filter((m) => !m.isAbstract)) {
      const ctor = ((await import(pathToFileURL(new Source().init().of(c.name)).href)) as Record<string, (new () => UcpComponent) | undefined>)[c.name];
      if (ctor === undefined || !(ctor.prototype instanceof UcpComponent)) continue;
      concrete += 1;
      const probe = `${c.name}Probe`; // DISTINCT from the class name: `name` falls back to constructor.name, so the own name proves nothing (oopTester F1)
      try {
        if (new ctor().init({ name: probe }).name !== probe) modelless.push(c.name);
      } catch {
        modelless.push(c.name); // "no model class declared" — radical-oop §3 violated
      }
    }
    expect(concrete).toBeGreaterThan(0); // DERIVED from the catalog (F2): the probe saw real components, never a pinned count
    expect(modelless).toEqual([]); // was exactly [OoshUnit, RadicalOopGate] at the pin 8cdc464; both now have model classes
  });

  it('D1 — the layout component folders ARE the real component kind (no stand-in): each is an instance of its own class, carrying its name', () => {
    const layout = catalog.homeLayout('');
    const owners = new Set(classes.map((c) => layout.ownerOf(c)).filter((o) => o !== 'Web4MDA'));
    expect(owners.size).toBeGreaterThan(0);
    for (const owner of owners) {
      const namespace = classes.find((c) => c.name === owner)?.namespace ?? '';
      // BESIDE the Version (rule 4): a component hangs on the Package itself, under its Namespace (Web4MDA.MOF.M3 → Web4MDA/MOF/M3)
      let parent = layout.packageFolder().parent;
      for (const segment of new RelativeNamespace().init(namespace, catalog.packageQualifiedName()).below) parent = parent?.children.find((f) => f instanceof UcpComponent && f.name === segment) ?? null;
      expect(parent, owner).toBeInstanceOf(UcpComponent);
      const folder = parent instanceof UcpComponent ? parent.children.find((f) => f instanceof UcpComponent && f.name === owner) : undefined;
      expect(folder?.constructor.name, owner).toBe(owner);
    }
  });

  it('AC6 component diagrams are failable: a .component diagram the model does NOT produce (a non-component class) is named — RED; a removed component .puml is named', async () => {
    const diagrams = await new ComponentDiagrams().init(catalog);
    const layout = catalog.homeLayout('');
    const view = new M1ComponentView();
    const unit = classes.find((c) => !view.isComponent(c, layout)); // DERIVED: a class the model renders no diagram for
    expect(unit, 'a non-component class exists — the seed is real').toBeDefined();
    if (unit === undefined) return;
    const real = diagrams.all.find((f) => f.endsWith('.component.puml'));
    expect(real, 'the model renders at least one component diagram').toBeDefined();
    if (real === undefined) return;
    const seed = real.replace(/[^/]+\.component\.puml$/, `${unit.name}.component.puml`); // a diagram the model does not produce
    expect(diagrams.unexplained(diagrams.all), 'the model\'s own set is clean').toEqual([]);
    expect(diagrams.unexplained([...diagrams.all, seed]), 'the seeded diagram is NAMED').toEqual([seed]);
    expect(diagrams.missing(diagrams.all.filter((f) => f !== real)), 'a component\'s removed .puml is NAMED').toEqual([real]);
    // ruling d seed: delete one OTHER component's .svg — the skip set is no longer exactly {Web4MDA package} → RED, named
    const onDisk = diagrams.all.filter((f) => f !== diagrams.packageSvg); // the committed shape: only the Package's svg skipped
    expect(diagrams.missingSvg(onDisk), 'the ruled shape: skip set == [Package svg]').toEqual([diagrams.packageSvg]);
    const other = onDisk.find((f) => f.endsWith('.component.svg')); // DERIVED: another rendered component's svg
    expect(other, 'another component svg exists — the seed is real').toBeDefined();
    if (other === undefined) return;
    const seeded = diagrams.missingSvg(onDisk.filter((f) => f !== other));
    expect(seeded, 'the deleted svg is NAMED').toContain(other);
    expect(seeded, 'the skip set is no longer the ruled one').not.toEqual([diagrams.packageSvg]);
  });

  it('AC6 is failable: a class file in the WRONG layer (or the wrong component) is not in the oracle set — RED', async () => {
    const oracle = await new LayoutOracle().init(classes, catalog.packageQualifiedName());
    const expected = new Set(classes.flatMap((c) => oracle.files(c.name, c.isInterface)));
    const right = oracle.files('NpmPackageModel', false)[0] ?? '';
    expect(expected.has(right)).toBe(true);
    expect(expected.has(right.replace('/layer3/', '/layer2/'))).toBe(false); // wrong layer
    expect(expected.has(right.replace('/NpmPackage/latest/', '/'))).toBe(false); // hoisted out of its component
  }, 10000);

  it('AC7 — retired, not doubled: gen/ does NOT exist (spec 12 inc 6 C4); every generated language lives in its component', () => {
    expect(existsSync('gen'), 'gen/ is retired: no generator targets it').toBe(false);
    expect(catalog.homeDirectories, 'floor: no home directory of today may silently drop out').toEqual(expect.arrayContaining(['js', 'thinglish.ts', 'thinglish.js', 'puml', 'svg', 'mmd', 'thinglish', 'oosh', 'sample']));
    for (const d of catalog.homeDirectories) expect(generated.some((f) => f.includes(`/latest/src/${d}/`)), d).toBe(true); // each target present at HOME — not vacuous
  });

  it('AC7 / rule 8 — every generated import RESOLVES to an existing layout file', () => {
    expect(modules.length).toBe(units * 3); // js, thinglish.ts, thinglish.js — the held ts lives in the components (below)
    const broken = modules.flatMap((f) => new Imports().unresolved(f, readFileSync(f, 'utf8')));
    expect(broken).toEqual([]);
    expect(modules.some((f) => /from '\.\.\//.test(readFileSync(f, 'utf8')))).toBe(true); // cross-folder imports exist and were checked
  });

  it('AC7 / rule 8 — every import of the components\' OWN src/ts resolves too (the held language, read where it lives, never from generated output)', () => {
    const own = new Tree().init('EAMD.ucp/Components').files.filter((f) => f.includes(`/src/${held}/`) && f.endsWith('.ts'));
    expect(own.length).toBeGreaterThanOrEqual(units - 1); // every catalogued class's src (+ the placed M1Catalog)
    expect(own.flatMap((f) => new Imports().unresolved(f, readFileSync(f, 'utf8')))).toEqual([]);
    expect(own.some((f) => /from '\.\.\//.test(readFileSync(f, 'utf8')))).toBe(true);
  });

  it('AC7 / rule 8 is failable: a seeded WRONG specifier is reported unresolved — RED', () => {
    const file = modules.find((f) => f.endsWith('/NpmPackage/latest/src/js/EAM/layer2/NpmPackage.js')) ?? '';
    const text = readFileSync(file, 'utf8');
    const seeded = text.replace(/from '(\.\.\/[^']*)UcpComponent\.js'/, "from '$1Nowhere.js'");
    expect(seeded).not.toBe(text);
    expect(new Imports().unresolved(file, seeded)).toHaveLength(1);
  });

  it('AC7 — the layout JS EXECUTES: every generated ES module (js + thinglish.js) imports cleanly and exports its class', async () => {
    const js = modules.filter((f) => /\/src\/(js|thinglish\.js)\//.test(f));
    expect(js.length).toBe(units * 2);
    for (const f of js) {
      const name = (f.split('/').pop() ?? '').replace(/(\.class|\.interface)?\.js$/, '');
      const module = (await import(pathToFileURL(f).href)) as Record<string, unknown>;
      expect(typeof module[name], f).toBe('function');
    }
  }, 60000);

  it('AC5 — the tree is the only address: no writer in src/ concatenates a flat layout string (derived scan over every src file)', () => {
    const flat = /(['`])gen\/(ts|js|thinglish|puml|svg|mmd|oosh|sample)\b|\$\{root\}\/(ts|js|thinglish|puml|svg|mmd|oosh|sample)\b|\$\{root\}\/\$\{language/;
    const src = new Tree().init('EAMD.ucp/Components').files.filter((f) => f.endsWith('.ts') && !f.includes('/latest/test/'));
    expect(src.length).toBeGreaterThan(40);
    expect(src.filter((f) => flat.test(readFileSync(f, 'utf8')))).toEqual([]);
    expect(flat.test('mkdirSync(`${root}/puml`)')).toBe(true); // failable: the pre-inc-3 writer shape is SEEN
  });

  it('rule 8 — a dependency carries a CLASS reference, never a stored path: no catalogued dependency unit has a path-like target (U1 S3 ruling oopPO 2026-10-14: the imports it used to read are DERIVED from these units)', () => {
    expect(classes.flatMap((c) => c.imports), 'U1 S3: no authored import is left to carry anything').toEqual([]);
    const imports = classes.flatMap((c) => c.relationships.filter((r) => r.kind === 'dependency').map((r) => `${c.name}: ${r.target}`));
    expect(imports.length).toBeGreaterThan(80);
    expect(imports.filter((i) => /[/.]/.test(i.split(': ')[1] ?? ''))).toEqual([]);
    expect(Object.keys(new M1Layout().init())).not.toContain('from');
  });
});
