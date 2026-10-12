// test-subject: Package — H5m-3 rev 3: subject by ASSERTIONS
// vitest-solo: spawns npm/node/tsc/tsx child processes — a CPU contention source AND victim (oopTester timeout-class-c41c2a8)
import { Child } from '../../../latest/test/Child.js';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../../../MOF/M1/M1Layout/latest/src/ts/EAM/layer2/M1Layout.js';
import type { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { Namespace } from '../../../Namespace/latest/src/ts/EAM/layer2/Namespace.js';
import { NodeShell } from '../../../latest/src/ts/EAM/layer2/NodeShell.js';
import { NpmPackage } from '../../../NpmPackage/latest/src/ts/EAM/layer2/NpmPackage.js';
import { Package } from '../src/ts/EAM/layer2/Package.js';
import { UcpComponent } from '../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { Version } from '../../../Version/latest/src/ts/EAM/layer2/Version.js';
import { Source } from '../../../latest/test/Source.js';
import { Scratch } from '../../../latest/test/Scratch.js';
import { StoreOutputRoots } from '../../../latest/test/StoreOutputRoots.js';

/**
 * spec/ucp.md T4 + T6 and spec/eamd-ucp.md rule 4, as RULED by Tron 2026-09-30 and built at 7a7304c — oopTester gate.
 * Resolves my two increment-1 findings by VERIFYING, never inheriting: (F1) a unit always has its model, hence a uuid;
 * (F2) a container's `children` is NEVER a filtered view, ONE attach path, `Package.add` refuses a leaf.
 * LAYOUT: a Package's sub-components live BESIDE its Version. Every scan list is DERIVED (catalog, gen walk).
 * FINDING (not in the green count, skipped visibly): `children` hands out the live array — a second attach path.
 */
class Placement {
  constructor() {}
  init(): this {
    return this;
  }
  /** The store-output folders this oracle SKIPPED (deduplicated, counted and reported — never a silent skip). */
  readonly skipped = new Set<string>();
  private tail = '';
  /**
   * STORE OUTPUT, EXACT (oopPO F2 ruling A): ONLY `<version>/<model>/<store-output>` — the tail DERIVED through
   * StoreOutputRoots from M1Layout.storeOutputFolder, the ONE owner of the name (no path literal). Any OTHER folder in a
   * model folder is a held source and is CHECKED — the old rule skipped every folder there, a rogue one included.
   */
  isStoreOutput(d: string): boolean {
    if (this.tail === '') this.tail = new StoreOutputRoots().init(new M1Catalog().init()).tail;
    return d.split('/').slice(-3).join('/') === this.tail;
  }
  /** The skipped store-output folders under `root`, relative to it, sorted — compared to the DERIVED set, exactly (oopPO F2). */
  skippedUnder(root: string): string[] {
    return [...this.skipped].filter((d) => d.startsWith(`${root}/`)).map((d) => d.slice(root.length + 1)).sort();
  }
  /** The folders found in a `<version>/<model>` folder that NO M1Layout element owns (oopPO F2 round 2) — RED by name. */
  readonly unowned = new Set<string>();
  /**
   * OWNERSHIP (oopPO F2 round 2, 2026-10-12): every folder directly in a `<version>/<model>` folder must be an M1Layout
   * element. M1Layout owns exactly one there — its store-output folder (`storeOutputFolder`) — so the model folder and
   * the owned child are both DERIVED from the same tail (no literal). Any other child is unowned: recorded, still walked.
   */
  isUnowned(d: string): boolean {
    if (this.tail === '') this.tail = new StoreOutputRoots().init(new M1Catalog().init()).tail;
    const segments = this.tail.split('/');
    const owned = segments.pop() ?? '';
    const parts = d.split('/');
    return parts.slice(-3, -1).join('/') === segments.join('/') && parts[parts.length - 1] !== owned;
  }
  /** The unowned folders under `root`, relative to it, sorted. */
  unownedUnder(root: string): string[] {
    return [...this.unowned].filter((d) => d.startsWith(`${root}/`)).map((d) => d.slice(root.length + 1)).sort();
  }
  /**
   * Every HELD-SOURCE directory under `root`, descending INTO every folder (a nested `latest` must be visible) — but
   * never into STORE OUTPUT (layout B links, regenerated and pruned by the store, oopPO R1/R3): those are skipped and
   * counted. An oracle that finds anchors by name searches sources only.
   */
  dirs(root: string): string[] {
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => {
      const d = `${root}/${e.name}`;
      if (!e.isDirectory() || new M1Catalog().isScratch(d)) return [];
      if (this.isStoreOutput(d)) {
        this.skipped.add(d);
        return [];
      }
      if (this.isUnowned(d)) this.unowned.add(d);
      return [d, ...this.dirs(d)];
    });
  }
  /** The Package folder candidates: every held-source directory named like the Package (exactly one is RIGHT). */
  anchors(root: string, packageName: string): string[] {
    return this.dirs(root).filter((d) => d.endsWith(`/${packageName}`));
  }
  /** The component placements below the Package folder P: `<ns...>/<C>/latest`, the Package's own `latest` excluded. */
  measured(p: string): string[] {
    return this.dirs(p)
      .filter((d) => d.endsWith('/latest'))
      .map((d) => d.slice(p.length + 1))
      .filter((d) => d !== 'latest')
      .sort();
  }
  /** A `latest` folder with a `latest` above it = the OLD in-Version placement (eamd-ucp.md rule 4 forbids it). */
  nested(p: string): string[] {
    return this.dirs(p)
      .map((d) => d.slice(p.length + 1))
      .filter((d) => /(^|\/)latest\/(.+\/)?latest$/.test(d));
  }
  /** The ORACLE, from the MODEL only: every concrete, non-interface UcpComponent descendant but the Package itself. */
  expected(catalog: M1Catalog, packageName: string): string[] {
    // the component tree: the placed M1Catalog is a real component folder too (spec 12 rule 6 (a), inc 6 C4)
    const models = [...catalog.classes(), catalog.placedModel()];
    const byName = new Map(models.map((m) => [m.name, m]));
    const isComponent = (m: ClassModel): boolean => {
      if (m.relationships.some((r) => r.kind === 'containedBy' && r.name === '')) return false; // a UNIT of its containedBy target (plan 2026-10-01, Tron: relationship unit) — it lives in that component, it is not one
      let s = m.superclass.replace(/<.*/, '');
      while (s !== '') {
        if (s === 'UcpComponent') return true;
        s = (byName.get(s)?.superclass ?? '').replace(/<.*/, '');
      }
      return false;
    };
    const components = models.filter((m) => !m.isAbstract && !m.isInterface && m.name !== packageName && isComponent(m)).map((m) => `${m.sourceUnit(catalog.packageQualifiedName())}/latest`);
    // a home whose namespace folder IS a component (e.g. Web4MDA.Ior -> Ior/latest for the abstract TaggedProfile/TaggedComponent)
    // is that component's OWN Version (rule 4), already a placement — never a second, ruling-4 home (oopTester I5: my I4d oracle
    // double-counted it). Ruling-4 homes are only the PLAIN-Namespace ones; derived from the components, not a hand list.
    return [...components, ...this.homes(models, packageName).filter((h) => !components.includes(h))].sort();
  }
  /**
   * Ruling 4 (Tron 2026-10-05, eamd-ucp rule 3's ONE exception): a Version inside a plain Namespace is the HOME of Package units,
   * NOT a component — DERIVED from the MODEL: each ABSTRACT class whose namespace reaches BELOW the Package yields
   * `<namespace below the Package>/latest` (M3Element, Web4MDA.MOF.M3 -> MOF/M3/latest). An underived `latest` stays RED both ways.
   */
  homes(models: ClassModel[], packageName: string): string[] {
    const root = new M1Catalog().init().packageQualifiedName().split('.'); // spec/eamd-ucp.md:72 @985e23841 (rule 7a, ONE ROOT): namespaces are rooted at the package QUALIFIED name — never its first bare segment
    const below = (ns: string): string[] => (ns.split('.').slice(0, root.length).join('.') === root.join('.') ? ns.split('.').slice(root.length) : []);
    return [...new Set(models.filter((m) => m.isAbstract && below(m.namespace).length > 0).map((m) => `${below(m.namespace).join('/')}/latest`))];
  }
}

class Walk {
  constructor() {}
  init(): this {
    return this;
  }
  files(root: string): string[] {
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (new M1Catalog().isScratch(`${root}/${e.name}`) ? [] : this.files(`${root}/${e.name}`)) : [`${root}/${e.name}`]));
  }
}

const V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const PLACE = new Placement().init();

describe('T4 + T6 · 7a7304c · production classes (oopTester)', () => {
  it('T4 (F1): every concrete LEAF unit (UcpUnit, not UcpComponent — derived from the catalog) has its model and a v4 uuid', async () => {
    const catalog = new M1Catalog().init();
    const models = [...catalog.classes(), catalog.placedModel()];
    const byName = new Map(models.map((m) => [m.name, m]));
    const chain = (m: ClassModel): string[] => {
      const out: string[] = [];
      let s = m.superclass.replace(/<.*/, '');
      while (s !== '') {
        out.push(s);
        s = (byName.get(s)?.superclass ?? '').replace(/<.*/, '');
      }
      return out;
    };
    const leaves = models.filter((m) => !m.isAbstract && !m.isInterface && chain(m).includes('UcpUnit') && !chain(m).includes('UcpComponent'));
    expect(leaves.map((m) => m.name)).toContain('NodeShell'); // the unit that had no uuid (finding 1) is in the derived set
    for (const m of leaves) {
      const url = pathToFileURL(`${process.cwd()}/${new Source().init().of(m.name)}`).href;
      const k = (await import(/* @vite-ignore */ url))[m.name] as new () => { init(): { uuid: string } };
      expect(k.name, m.name).toBe(m.name);
      expect(new k().init().uuid, m.name).toMatch(V4);
    }
    expect(new NodeShell().init().uuid).toMatch(V4);
  });

  it('T6 (F2): a Package\'s children is EVERYTHING held — its Version AND its sub-components; `components` is the NAMED narrower view', () => {
    const pkg = new Package().init({ name: 'P' });
    const version = Version.latest(pkg);
    const sub = new Package().init({ name: 'Sub' });
    pkg.add(sub);
    expect(pkg.children).toEqual([version, sub]);
    expect(pkg.components).toEqual([sub]);
    expect(pkg.children.length).toBeGreaterThan(pkg.components.length); // narrowing happens in the named view, never in children
    expect(version).toBeInstanceOf(Namespace);
  });

  it('T6 (F2): ONE attach path — Version.latest attaches THROUGH add, and is minted once', () => {
    class Refusing extends Package {
      override add(_child: UcpComponent): this {
        throw new Error('sentinel: add was called');
      }
    }
    expect(() => Version.latest(new Refusing().init({ name: 'R' }))).toThrow('sentinel: add was called');
    const pkg = new Package().init({ name: 'P' });
    const a = Version.latest(pkg);
    const b = Version.latest(pkg);
    expect(b).toBe(a);
    expect(pkg.children.filter((c) => c instanceof Version)).toHaveLength(1);
  });

  it('T6 (F2): Package.add REFUSES a leaf at runtime, and nothing is silently kept', () => {
    const pkg = new Package().init({ name: 'P' });
    const leaf = new NodeShell().init();
    expect(() => (pkg as unknown as { add(x: unknown): void }).add(leaf)).toThrow(/holds UcpComponents only/);
    expect(pkg.children).toEqual([]);
    expect(leaf.parent).toBeUndefined();
  });

  it('T6 (F2): NpmPackage.dependencies is its OWN relationship — not a filter over children', () => {
    const npm = NpmPackage.of();
    expect(npm.dependencies.length).toBeGreaterThan(0);
    expect(npm.children).toEqual([]);
    const before = npm.dependencies.length;
    npm.depend(NpmPackage.dependency('5f0c1e2a-3b4d-4e6f-8a9b-0c1d2e3f4a5b', 'seed-dep', '^1.0.0'));
    expect(npm.dependencies).toHaveLength(before + 1);
    expect(npm.children).toEqual([]);
    for (const d of npm.dependencies) expect(npm.children).not.toContain(d);
  });

  it('FINDING T6 one-path (oopTester, measured on 7a7304c) — FIXED: children is a FROZEN read-only view, so a push past Package.add THROWS and tsc refuses it; nothing lands', () => {
    const pkg = new Package().init({ name: 'P' });
    // @ts-expect-error — tsc refuses: children is readonly UcpUnit[] (the directive itself is failable: TS2578 if the push ever type-checks again)
    expect(() => pkg.children.push(new NodeShell().init())).toThrow(TypeError);
    expect(pkg.children).toEqual([]);
  });
});

describe('T4 + T6 · 7a7304c · the TYPES refuse what the runtime refuses (tsc seeds, failable both ways)', () => {
  it('tsc: a model-less concrete UcpUnit does not compile (F1); Package.add rejects a leaf, accepts a component (F2)', () => {
    const dir = new Scratch().at(import.meta.url).fixture('rulings-tsc');
    const root = process.cwd();
    try {
      writeFileSync(`${dir}/package.json`, '{ "type": "module" }');
      writeFileSync(
        `${dir}/tsconfig.json`,
        JSON.stringify({
          extends: `${root}/tsconfig.json`,
          compilerOptions: { rootDir: '/', noEmit: true, declaration: false, declarationMap: false, sourceMap: false, typeRoots: [`${root}/node_modules/@types`] },
          exclude: [], // the seed lives in the scratch tmp (…/latest/test/gen/tmp), which the inherited repo tsconfig excludes
          include: [`${dir}/*.ts`],
        }),
      );
      const head = [
        `import { UcpUnit } from '${root}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpUnit.js';`,
        `import { NodeShellModel } from '${root}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/NodeShellModel.js';`,
        `import { NodeShell } from '${root}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/NodeShell.js';`,
        `import { Package } from '${root}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/Package/latest/src/ts/EAM/layer2/Package.js';`,
      ].join('\n');
      const programs: Record<string, string> = {
        control: `${head}\nexport class Good extends UcpUnit<NodeShellModel> {\n  protected defaultModel(): NodeShellModel {\n    return new NodeShellModel();\n  }\n}\nnew Package().init().add(new Package().init());\n`,
        'model-less unit': `${head}\nexport class Bare extends UcpUnit {}\nnew Bare();\n`,
        'leaf into a Package': `${head}\nnew Package().init().add(new NodeShell().init());\n`,
      };
      const result: Record<string, boolean> = {};
      for (const [label, code] of Object.entries(programs)) {
        writeFileSync(`${dir}/probe.ts`, code);
        try {
          Child.execFileSync(`${root}/node_modules/.bin/tsc`, ['-p', `${dir}/tsconfig.json`], { stdio: 'pipe' });
          result[label] = true;
        } catch {
          result[label] = false;
        }
      }
      expect(result).toEqual({ control: true, 'model-less unit': false, 'leaf into a Package': false });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});

describe('T4 + T6 · 7a7304c · the GENERATED JS executes the same rulings (oopTester)', () => {
  const gen = new Walk().init().files('EAMD.ucp/Components').filter((f) => f.includes('/src/js/') && f.endsWith('.js')); // spec 12 rule 6 (a): generated JS lives in its component (<Owner>/latest/src/js)
  const find = (name: string): string => {
    const hits = gen.filter((f) => f.endsWith(`/${name}.js`));
    if (hits.length !== 1) throw new Error(`generated ${name}.js: expected exactly one under /src/js/, found ${hits.length}`);
    return hits[0] ?? '';
  };
  const load = async (name: string): Promise<Record<string, unknown>> => (await import(pathToFileURL(`${process.cwd()}/${find(name)}`).href)) as Record<string, unknown>;

  it('generated: NodeShell has a v4 uuid; Package keeps Version + sub-component in children, names the view, refuses a leaf; latest once; npm deps are not children', async () => {
    type Node = { init(j?: unknown): Node; add(c: unknown): Node; children: unknown[]; components: unknown[]; uuid: string; dependencies: unknown[] };
    const GShell = (await load('NodeShell'))['NodeShell'] as new () => Node;
    const GPackage = (await load('Package'))['Package'] as new () => Node;
    const GVersion = (await load('Version'))['Version'] as { latest(c: unknown): unknown };
    const GNpm = (await load('NpmPackage'))['NpmPackage'] as { of(): Node };
    expect(new GShell().init().uuid).toMatch(V4);
    const pkg = new GPackage().init({ name: 'P' });
    const version = GVersion.latest(pkg);
    const sub = new GPackage().init({ name: 'Sub' });
    pkg.add(sub);
    expect(pkg.children).toEqual([version, sub]);
    expect(pkg.components).toEqual([sub]);
    expect(GVersion.latest(pkg)).toBe(version);
    expect(() => pkg.add(new GShell().init())).toThrow(/holds UcpComponents only/);
    expect(pkg.children).toHaveLength(2);
    const npm = GNpm.of();
    expect(npm.dependencies.length).toBeGreaterThan(0);
    expect(npm.children).toEqual([]);
  });
});

describe('eamd-ucp.md rule 4 · 7a7304c · sub-components live BESIDE the Version (the committed component tree, model-derived oracle)', () => {
  const packageName = new M1Catalog().init().packageModel().name; // the package NAME, asked of the catalog (P2a: an un-populated layout knows none)
  const anchors = PLACE.anchors('EAMD.ucp/Components', packageName);
  const p = anchors[0] ?? '';

  it('R3 seed: a derived link folder named like the Package is IGNORED; a duplicate HELD SOURCE folder is RED, naming both', () => {
    const s = new Scratch().at(import.meta.url).fixture('r3-anchors');
    mkdirSync(`${s}/EAMD.ucp/Components/a/${packageName}/latest/model/scenarios/${packageName}/MethodModel`, { recursive: true }); // layout B: store output
    expect(PLACE.anchors(`${s}/EAMD.ucp/Components`, packageName), 'the link folder is not a source').toEqual([`${s}/EAMD.ucp/Components/a/${packageName}`]);
    mkdirSync(`${s}/EAMD.ucp/Components/b/${packageName}/latest`, { recursive: true }); // the seed: a second HELD Package folder
    expect(PLACE.anchors(`${s}/EAMD.ucp/Components`, packageName).sort(), 'a duplicate source is named').toEqual([`${s}/EAMD.ucp/Components/a/${packageName}`, `${s}/EAMD.ucp/Components/b/${packageName}`]);
  });

  it('the anchor search is NON-VACUOUS and reported: CHECKED held dirs / SKIPPED store-output folders / TOTAL', () => {
    const checked = PLACE.dirs('EAMD.ucp/Components').length;
    const skipped = [...PLACE.skipped].filter((d) => d.startsWith('EAMD.ucp/Components/')).length;
    console.log(`R3 anchors: CHECKED ${checked} / SKIPPED ${skipped} store-output folders / TOTAL ${checked + skipped}`);
    expect(skipped, 'the committed tree holds layout-B links: the skip is exercised, never vacuous').toBeGreaterThan(0);
    expect(PLACE.skippedUnder(p), 'F2: the SKIPPED folders are EXACTLY the derived store-output folders (one per component owning a part) — a stray one is RED by name').toEqual(new StoreOutputRoots().init(new M1Catalog().init()).relative);
    expect(PLACE.unownedUnder('EAMD.ucp/Components'), 'F2 round 2: every folder in a <version>/<model> folder is owned by an M1Layout element — an unowned one is RED by name').toEqual([]);
  });

  it('F2 is failable on a SCRATCH tree (never the real one): a STRAY store-output folder is skipped and NAMED as not derived; a rogue folder in a model folder is CHECKED, never skipped', () => {
    const s = new Scratch().at(import.meta.url).fixture('f2-store-output');
    const roots = new StoreOutputRoots().init(new M1Catalog().init());
    const versionModel = roots.tail.split('/').slice(0, -1).join('/'); // derived: the folder that HOLDS the store output
    mkdirSync(`${s}/StrayF2/${roots.tail}`, { recursive: true }); // a component that owns NO part
    mkdirSync(`${s}/Ior/${versionModel}/RogueF2`, { recursive: true }); // a rogue folder in a model folder
    writeFileSync(`${s}/Ior/${versionModel}/RogueF2/Rogue.ts`, 'export const rogue = 1;\n');
    const seeded = new Placement().init();
    const walked = seeded.dirs(s);
    expect(seeded.skippedUnder(s).filter((d) => !roots.relative.includes(d)), 'the stray folder, by name').toEqual([`StrayF2/${roots.tail}`]);
    expect(walked, 'the rogue model folder is walked: CHECKED, not skipped').toContain(`${s}/Ior/${versionModel}/RogueF2`);
    expect(seeded.skippedUnder(s), 'the rogue folder is NOT skipped').not.toContain(`Ior/${versionModel}/RogueF2`);
    expect(seeded.unownedUnder(s), 'F2 round 2: the rogue model folder is UNOWNED — RED by name, exactly; the store-output folder is owned').toEqual([`Ior/${versionModel}/RogueF2`]);
  });

  it('the Package folder is found (exactly one) and holds its own Version `latest` as a direct child', () => {
    expect(anchors).toHaveLength(1);
    expect(readdirSync(p)).toContain('latest');
  });

  it('BOTH WAYS: every model-derived component sits at <ns>/<C>/latest beside the Version, and nothing else does', () => {
    const expected = PLACE.expected(new M1Catalog().init(), packageName);
    expect(expected.length).toBeGreaterThan(0);
    expect(PLACE.measured(p)).toEqual(expected);
  });

  it('the OLD in-Version placement is absent: no `latest` folder anywhere below another `latest`', () => {
    expect(PLACE.nested(p)).toEqual([]);
  });

  it('is failable: the same predicates go RED on a seeded old in-Version placement and on a dropped component', () => {
    const t = new Scratch().at(import.meta.url).fixture('rulings-layout');
    try {
      mkdirSync(`${t}/latest/PlantUmlServer/latest`, { recursive: true });
      mkdirSync(`${t}/Namespace/latest`, { recursive: true });
      expect(PLACE.nested(t)).toEqual(['latest/PlantUmlServer/latest']);
      expect(PLACE.measured(t)).not.toEqual(['Namespace/latest', 'PlantUmlServer/latest']);
      expect(PLACE.measured(t)).toContain('latest/PlantUmlServer/latest');
    } finally {
      rmSync(t, { recursive: true, force: true });
    }
  });
});
