// test-subject: M1Catalog — the package's qualified name is asked of the catalog, ONE derived method (spec/eamd-ucp.md rule 6 + AC9, P2a, oopPO R1 2026-10-12)
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../src/ts/EAM/layer2/M1Catalog.js';

/** One source line a reader carries: where it lives (a catalogued class, or the placed M1Catalog file) and its text. */
type SourceLine = { owner: string; line: number; text: string };

/**
 * The readers of the package root — the scan list DERIVED from ground truth (gating canon): every catalogued class's
 * method bodies, plus the ONE placed, uncatalogued MOF unit's own source (it carries no Definition). Never a hand list.
 */
class PackageRootReaders {
  private lines: SourceLine[] = [];
  private pkg = '';
  private qualified = '';
  constructor() {}

  init(catalog: M1Catalog): this {
    this.pkg = catalog.packageModel().name;
    this.qualified = catalog.packageQualifiedName(); // rule 7a: own declarations and literal roots are QUALIFIED, read from the folders
    for (const c of catalog.classes()) for (const m of c.methods) m.body.forEach((text, i) => this.lines.push({ owner: `${c.name}.${m.name}`, line: i + 1, text }));
    const placed = catalog.placedModel().name;
    readFileSync(new URL(`../src/ts/EAM/layer2/${placed}.ts`, import.meta.url), 'utf8')
      .split('\n')
      .forEach((text, i) => this.lines.push({ owner: placed, line: i + 1, text }));
    return this;
  }

  /** Every scanned line (TOTAL) — the derived scan list itself. */
  get all(): SourceLine[] {
    return this.lines;
  }

  /** The package NAME the guards are rooted at — derived from the catalog, never typed. */
  get packageName(): string {
    return this.pkg;
  }

  /** Every hit, as `<guard> <owner>:<line>` — a reader that computes the package root some other way than packageQualifiedName(). */
  hits(lines: SourceLine[] = this.lines): string[] {
    return lines.flatMap((l) => this.guardsOf(l.text).map((g) => `${g} ${l.owner}:${l.line}`));
  }

  /** A class's OWN namespace/component DECLARATION is data, not a reader (AC9): NAMED and COUNTED, never silently skipped. */
  ownDeclarations(): SourceLine[] {
    return this.lines.filter((l) => this.isOwnDeclaration(l.text));
  }

  /** The named guards a line trips; an own declaration trips none. */
  guardsOf(raw: string): string[] {
    const text = raw.replace(/\s\/\/\s.*$/, ''); // a trailing comment is not code
    if (this.isOwnDeclaration(text)) return [];
    const out: string[] = [];
    if (/\.split\('\.'\)\.slice\(1\)|\bsegments\.slice\(1\)/.test(text)) out.push('slice-root');
    if (/packageName/.test(text) && /\.namespace\b|\bnamespace\s*=|join\('\.'\)|\bsegments\b/.test(text)) out.push('name-as-namespace');
    if (new RegExp(`['"\`](${this.root}|${this.pkg})\\.[A-Z]`).test(text)) out.push('literal-namespace'); // a namespace or class segment is PascalCase/UPPER; `Web4MDA.generate` in a message names a method
    if (new RegExp(`['"\`]${this.pkg}['"\`]`).test(text)) out.push('name-literal'); // the package NAME typed by hand: derived from the catalog instead
    return out;
  }

  private isOwnDeclaration(text: string): boolean {
    return new RegExp(`^\\s*(return '${this.root}(\\.\\w+)+';|(namespace|component): '${this.root}(\\.\\w+)+',)$`).test(text);
  }

  /** The package qualified name as a regex root (dots literal) — the root every own declaration and every typed literal is measured at. */
  private get root(): string {
    return this.qualified.replace(/\./g, '\\.');
  }
}

describe('spec/eamd-ucp.md rule 6 + AC9 — the package root is asked of ONE derived method (P2a, oopPO R1)', () => {
  const catalog = new M1Catalog().init();
  const readers = new PackageRootReaders().init(catalog);

  it('packageQualifiedName() is READ from the folders (rule 7a, P2b′): the package class sits AT it (its Mof.key) and EVERY other catalogued namespace is rooted at it, segment-wise', () => {
    const qualified = catalog.packageQualifiedName();
    const pkg = catalog.packageModel();
    expect(`${pkg.namespace}.${pkg.name}`, 'the package class IS the root it defines').toBe(qualified);
    const here = decodeURIComponent(new URL('.', import.meta.url).pathname); // independent oracle: the dotted path right after the NEAREST EAMD.ucp/Components
    const below = here.slice(here.lastIndexOf('/EAMD.ucp/Components/') + '/EAMD.ucp/Components/'.length);
    expect(below.startsWith(`${qualified.split('.').join('/')}/`), `'${qualified}' is the folder path below Components of ${here}`).toBe(true);
    const root = qualified.split('.');
    const off = catalog.classes().filter((c) => c.name !== pkg.name && c.namespace.split('.').slice(0, root.length).join('.') !== qualified).map((c) => c.name);
    expect(off, 'classes (the package excepted) whose namespace does not start with the package qualified name').toEqual([]);
  });

  it('AC9 — DERIVED scan: no reader computes the package root except via packageQualifiedName() (slice-root / name-as-namespace / literal-namespace)', () => {
    expect(readers.hits()).toEqual([]);
  });

  it("AC9 — a class's OWN namespace declaration is the ONE allowance: NAMED and COUNTED (the placed M1Catalog's namespace getter + its model's namespace; its component is DERIVED, never declared — oopPO P5 Q2=A)", () => {
    expect(readers.ownDeclarations().map((l) => `${l.owner}:${l.line}`)).toHaveLength(2);
    expect(readers.ownDeclarations().every((l) => l.owner === catalog.placedModel().name)).toBe(true);
  });

  it('AC9 reports CHECKED / SKIPPED / TOTAL — the SKIPPED are exactly the named own declarations; every catalogued class with a method is in the scan', () => {
    const total = readers.all.length;
    const skipped = readers.ownDeclarations().length;
    const checked = total - skipped;
    console.log(`AC9 scan: CHECKED ${checked} / SKIPPED ${skipped} (own declarations: ${readers.ownDeclarations().map((l) => `${l.owner}:${l.line}`).join(', ')}) / TOTAL ${total}`);
    expect(checked + skipped).toBe(total);
    const scannedOwners = new Set(readers.all.map((l) => l.owner.split('.')[0]));
    const withMethods = catalog.classes().filter((c) => c.methods.some((m) => m.body.length > 0)).map((c) => c.name);
    expect(withMethods.filter((n) => !scannedOwners.has(n)), 'catalogued classes with a method body missing from the scan').toEqual([]);
  });

  it('AC9 COVERS the former hand-typed Ior registry keys (oopPO Q2 condition 2): the sites are DERIVED from the code, and re-seeding the old literal at EACH one REDs by its name', () => {
    const pkg = readers.packageName;
    const sites = readers.all.filter((l) => /Mof\.loadedClassNamed\('Ior'\)|\bIor\.parse\(/.test(l.text));
    console.log(`AC9 Ior sites (derived from the code, never a hand list): ${sites.length} — ${sites.map((l) => `${l.owner}:${l.line}`).join(', ')}`);
    expect(sites.length, 'the derivation finds the sites that reach Ior').toBeGreaterThan(0);
    for (const site of sites) {
      const seeded = site.text.replace(/Mof\.loadedClassNamed\('Ior'\)/g, `Mof.loadedClass('${pkg}.Ior')`).replace(/\bIor\.parse\(text\)/, `Reflect.get(Mof.loadedClass('${pkg}.Ior') ?? {}, 'parse').call(Mof.loadedClass('${pkg}.Ior'), text)`);
      expect(readers.hits([{ ...site, text: seeded }]), `${site.owner}:${site.line}`).toEqual([`literal-namespace ${site.owner}:${site.line}`]);
    }
  });

  it('AC9 seeds → RED BY GUARD NAME: each guard fires on its own seed and on nothing else', () => {
    const pkg = readers.packageName;
    const seed = (text: string): string[] => readers.hits([{ owner: 'Seed', line: 1, text }]);
    expect(seed("return [...this.namespace.split('.').slice(1), this.name].join('/');")).toEqual(['slice-root Seed:1']);
    expect(seed("const expected = [this.packageName, ...rest].join('.');")).toEqual(['name-as-namespace Seed:1']);
    expect(seed(`const mof = n.namespace === '${pkg}.MOF';`)).toEqual(['literal-namespace Seed:1']);
    expect(seed(`get packageName(): string { return '${pkg}'; }`)).toEqual(['name-literal Seed:1']);
    expect(seed(`throw new Error(\`${pkg}.generate: \${step} exited\`);`), 'a message naming a method is not a namespace').toEqual([]);
    expect(seed("if (user === this.placed) return [this.packageName];"), 'an array of owner NAMES is not a namespace').toEqual([]);
    expect(seed('if (owner === this.packageName) return this.version;'), 'owner identity is not a namespace').toEqual([]);
    expect(seed(`  return '${catalog.packageQualifiedName()}.MOF.M1';`), 'an own declaration (rule 7a: QUALIFIED) is the counted allowance, not a hit').toEqual([]);
    expect(seed(`  return '${pkg}.MOF.M1';`), 'the OLD bare-name root is a stale literal under 7a — a hit').toEqual(['literal-namespace Seed:1']);
  });
});

/** A catalog that has LOST its package class — the G7a mismatch seed (everything else is the real catalog). */
class PackagelessCatalog extends M1Catalog {
  constructor() {
    super();
  }
  override classes() {
    const key = super.packageQualifiedName();
    return super.classes().filter((c) => `${c.namespace}.${c.name}` !== key);
  }
}

describe('P2b′ — packageQualifiedName READS the folders, memoized; packageModel is the class AT it (spec/eamd-ucp.md rule 7a, oopPO GO 2026-10-12)', () => {
  const catalog = new M1Catalog().init();
  const components = (() => {
    const here = decodeURIComponent(new URL('.', import.meta.url).pathname);
    return here.slice(0, here.lastIndexOf('/EAMD.ucp/Components/') + '/EAMD.ucp/Components'.length);
  })();

  it('reads com.ceruleanCircle.Web4MDA from this module\'s folder chain, and the same from any folder of the package', () => {
    expect(catalog.packageQualifiedName()).toBe('com.ceruleanCircle.Web4MDA');
    expect(catalog.packageQualifiedNameOf(decodeURIComponent(new URL('.', import.meta.url).pathname))).toBe('com.ceruleanCircle.Web4MDA');
  });

  it('is MEMOIZED once per catalog: a second ask does not walk the folders again', () => {
    const fresh = new M1Catalog().init();
    const first = fresh.packageQualifiedName();
    expect(Reflect.get(fresh, 'packageKey')).toBe(first);
    expect(fresh.packageQualifiedName()).toBe(first);
  });

  it('SEED outside EAMD.ucp/Components → refused BY NAME', () => {
    expect(() => catalog.packageQualifiedNameOf('/usr/lib/node_modules/seed')).toThrow(/is not below EAMD\.ucp\/Components — there is no package root to read/);
  });

  it('SEED missing latest/ — no folder below Components holds one → refused BY NAME', () => {
    expect(() => catalog.packageQualifiedNameOf(`${components}/zzSeedNoLatest/stillNoLatest/leaf`)).toThrow(/holds a latest\/ — there is no package/);
  });

  it('G7a SEED mismatch — a catalog with NO class at the package qualified name: packageModel refuses BY NAME (found 0)', () => {
    expect(() => new PackagelessCatalog().init().packageModel()).toThrow(/exactly ONE catalogued class must be the package 'com\.ceruleanCircle\.Web4MDA' \(Mof\.key\(namespace, name\)\) — found 0/);
  });
});
