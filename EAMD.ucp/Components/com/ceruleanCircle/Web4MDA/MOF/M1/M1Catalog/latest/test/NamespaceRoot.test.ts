// test-subject: M1Catalog — the namespace ROOT is derived from the folders and the package by D1 (P2b, oopPO R1; plan G1, G2, G6)
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../src/ts/EAM/layer2/M1Catalog.js';

/** One authored source line: the file it lives in (repo-relative), its 1-based line number and its text. */
type SourceLine = { file: string; line: number; text: string };

/**
 * The ROOT — the namespace segments ABOVE the package, read from the FOLDERS this repository's components live in
 * (`EAMD.ucp/Components/<root…>/<package>/…`). An oracle independent of the catalog's own rule: D1 derives the package
 * from the namespaces, this derives the root from the disk. Never a literal.
 */
class NamespaceRoot {
  private repo = '';
  private segments: string[] = [];
  private pkg = '';
  constructor() {}

  init(catalog: M1Catalog): this {
    const here = fileURLToPath(import.meta.url);
    const marker = '/EAMD.ucp/Components/';
    const at0 = here.lastIndexOf(marker); // the INNERMOST repository: a clone nested in another repo's test/gen spells the marker twice
    if (at0 < 0) throw new Error('fixture: this test does not live below EAMD.ucp/Components');
    const repo = here.slice(0, at0);
    const below = here.slice(at0 + marker.length);
    this.pkg = catalog.packageModel().name;
    const folders = below.split('/');
    const at = folders.indexOf(this.pkg);
    if (at < 1) throw new Error(`fixture: the package folder '${this.pkg}' is not below EAMD.ucp/Components/<root>`);
    this.repo = repo;
    this.segments = folders.slice(0, at);
    return this;
  }

  /** The root namespace (dotted), derived from the folders. */
  get dotted(): string {
    return this.segments.join('.');
  }

  /** The root as a folder path (slashed), derived from the same folders. */
  get slashed(): string {
    return this.segments.join('/');
  }

  get packageName(): string {
    return this.pkg;
  }

  /** The authored lines in scope (plan D3, oopPO): every `src/ts` source and every Definition — never a generated render, a test or gen/. */
  authored(): SourceLine[] {
    const out: SourceLine[] = [];
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = `${dir}/${entry.name}`;
        if (entry.isDirectory()) {
          if (!['gen', 'node_modules', 'test', 'dist'].includes(entry.name)) walk(path);
          continue;
        }
        const rel = path.slice(this.repo.length + 1);
        if (!(rel.includes('/src/ts/') && rel.endsWith('.ts')) && !rel.endsWith('Definition.ts')) continue;
        readFileSync(path, 'utf8')
          .split('\n')
          .forEach((text, i) => out.push({ file: rel, line: i + 1, text }));
      }
    };
    walk(`${this.repo}/EAMD.ucp/Components`);
    return out;
  }
}

/** G2 — the root spelled by hand. A class's OWN declaration of a catalogued namespace/component is data (counted); anything else is a hit. */
class RootLiterals {
  private known = new Set<string>();
  private dottedRoot = '';
  private slashedRoot = '';
  constructor() {}

  init(catalog: M1Catalog, root: NamespaceRoot): this {
    for (const c of [...catalog.classes(), catalog.placedModel()]) this.known.add(c.namespace).add(`${c.namespace}.${c.name}`); // + the ONE placed, uncatalogued MOF unit's own declarations (as AC9 counts them)
    this.dottedRoot = root.dotted;
    this.slashedRoot = root.slashed;
    return this;
  }

  /** Code only: a comment line or a trailing comment is not code. */
  private code(raw: string): string {
    const t = raw.trim();
    if (t.startsWith('*') || t.startsWith('/*') || t.startsWith('//')) return '';
    return raw.replace(/\s\/\/\s.*$/, '');
  }

  /** `return '<v>';` / `namespace: '<v>',` / `component: '<v>',` whose value is a CATALOGUED namespace or component — the counted allowance. */
  isOwnDeclaration(text: string): boolean {
    const m = /^\s*(?:return '([^']*)';|(?:namespace|component): '([^']*)',)$/.exec(text);
    const value = m?.[1] ?? m?.[2];
    return value !== undefined && this.known.has(value);
  }

  /** Every dotted-root literal that is not an own declaration, as `<file>:<line>`. */
  dottedHits(lines: SourceLine[]): string[] {
    const re = new RegExp(`['"\`]${this.dottedRoot.replace(/\./g, '\\.')}['"\`.]`);
    return lines.filter((l) => re.test(this.code(l.text)) && !this.isOwnDeclaration(l.text)).map((l) => `${l.file}:${l.line}`);
  }

  /** Every slashed-root FOLDER PATH spelled in code — the named, counted exceptions (D3), never silently excluded. */
  pathHits(lines: SourceLine[]): SourceLine[] {
    return lines.filter((l) => this.code(l.text).includes(`${this.slashedRoot}/`));
  }

  ownDeclarations(lines: SourceLine[]): SourceLine[] {
    const re = new RegExp(`['"\`]${this.dottedRoot.replace(/\./g, '\\.')}[.'"\`]`);
    return lines.filter((l) => re.test(l.text) && this.isOwnDeclaration(l.text));
  }
}

describe('P2b — the package by D1, the root derived from the folders (oopPO R1, plan G1 / G2 / G6)', () => {
  const catalog = new M1Catalog().init();
  const root = new NamespaceRoot().init(catalog);
  const lines = root.authored();
  const literals = new RootLiterals().init(catalog, root);

  it('D1: the package is the ONE class whose qualified name prefixes every other namespace; its qualified name is <root>.<package>', () => {
    const pkg = catalog.packageModel();
    expect(pkg.namespace, 'the package lives in the root namespace read from the folders').toBe(root.dotted);
    expect(catalog.packageQualifiedName()).toBe(`${pkg.namespace}.${pkg.name}`);
    expect(catalog.packageQualifiedName()).toBe(`${root.dotted}.${root.packageName}`);
  });

  it('D1 refuses by name: seed the PRE-migration data (root stripped from every namespace) → "found 0", never a guess; revert → GREEN', () => {
    const held = catalog.classes().map((c) => catalog.storedModel(c.name)); // the models IN HAND — the catalog SEES an edit through them (storedModel)
    const before = held.map((c) => c.namespace);
    const prefix = `${root.dotted}.`;
    try {
      for (const c of held) c.namespace = c.namespace === root.dotted ? c.name : c.namespace.startsWith(prefix) ? c.namespace.slice(prefix.length) : c.namespace;
      expect(() => catalog.packageModel()).toThrow(/^M1Catalog\.packageModel: exactly ONE class's qualified name must prefix every other namespace \(the package, D1\) — found 0/);
    } finally {
      held.forEach((c, i) => (c.namespace = before[i] ?? c.namespace));
    }
    expect(catalog.packageModel().name).toBe(root.packageName);
  });

  it('G1: every class namespace starts with the root DERIVED from the folders; a seeded un-rooted namespace REDs BY CLASS NAME', () => {
    const qualified = `${root.dotted}.${root.packageName}`;
    const unrooted = (): string[] => catalog.classes().filter((c) => c.namespace !== root.dotted && c.namespace !== qualified && !c.namespace.startsWith(`${qualified}.`)).map((c) => c.name);
    expect(unrooted()).toEqual([]);
    const found = catalog.classes().find((c) => c.namespace.startsWith(`${qualified}.`));
    if (found === undefined) throw new Error('fixture: no class below the package');
    const victim = catalog.storedModel(found.name); // the model IN HAND — the catalog SEES the seed
    const kept = victim.namespace;
    try {
      victim.namespace = kept.slice(root.dotted.length + 1); // e.g. <package>.MOF.M3 — the pre-migration form
      expect(unrooted()).toEqual([victim.name]);
    } finally {
      victim.namespace = kept;
    }
    expect(unrooted()).toEqual([]);
  });

  it('G2: no hand-spelled ROOT namespace in authored src + Definition bodies (D3); own declarations of catalogued namespaces are COUNTED', () => {
    const own = literals.ownDeclarations(lines);
    console.log(`G2 scan: TOTAL ${lines.length} lines; own declarations ${own.length}; dotted hits ${literals.dottedHits(lines).length}`);
    expect(own.length, 'the derived own declarations exist (else the scan saw nothing)').toBeGreaterThan(catalog.classes().length);
    expect(literals.dottedHits(lines)).toEqual([]);
  });

  it('G2: the root as a FOLDER PATH is NAMED and COUNTED (D3) — confined to the npm entry (NpmPackage) and the generator steps (Web4MDA); anywhere else REDs by file', () => {
    const paths = literals.pathHits(lines);
    const owners = [...new Set(paths.map((l) => /\/(\w+)Definition\.ts$|\/src\/ts\/EAM\/layer\d\/(\w+)\.ts$/.exec(l.file)?.slice(1).find((x) => x !== undefined) ?? l.file))].sort();
    console.log(`G2 folder-path exceptions: ${paths.length} lines — ${owners.join(', ')}`);
    expect(owners).toEqual(['NpmPackage', root.packageName]);
  });

  it('G2 seeds → RED BY FILE: a dotted root literal (the old M1Layout line) and a root folder path elsewhere', () => {
    const seeded: SourceLine[] = [
      { file: 'Seed/Dotted.ts', line: 1, text: `    Namespace.declare('${root.dotted}', components).add(this.pkg);` },
      { file: 'Seed/Key.ts', line: 1, text: `    return Mof.loadedClass('${root.dotted}.${root.packageName}.Ior');` },
    ];
    expect(literals.dottedHits(seeded)).toEqual(['Seed/Dotted.ts:1', 'Seed/Key.ts:1']);
    expect(literals.dottedHits([{ file: 'Seed/Own.ts', line: 1, text: `    return '${root.dotted}.${root.packageName}';` }]), 'an own declaration of a catalogued namespace is the counted allowance').toEqual([]);
    expect(literals.dottedHits([{ file: 'Seed/Comment.ts', line: 1, text: ` * lives in ${root.dotted}` }]), 'a comment is not code').toEqual([]);
    expect(literals.pathHits([{ file: 'Seed/Path.ts', line: 1, text: `  const p = 'x/${root.slashed}/y';` }]).map((l) => l.file)).toEqual(['Seed/Path.ts']);
  });

  it('G6: a body-string namespace (renderer data inside a Definition) never carries the root — the migration touched ONLY class-level keys; a seed REDs by file', () => {
    const CLASS_KEY = /^ {6}(?:namespace|component): '[^']*',$/;
    const rootedBody = (ls: SourceLine[]): string[] =>
      ls.filter((l) => l.file.endsWith('Definition.ts') && !CLASS_KEY.test(l.text) && new RegExp(`namespace: \\\\?'${root.dotted.replace(/\./g, '\\.')}`).test(l.text)).map((l) => `${l.file}:${l.line}`);
    const body = lines.filter((l) => l.file.endsWith('Definition.ts') && !CLASS_KEY.test(l.text) && /namespace:/.test(l.text));
    console.log(`G6: body-string namespace lines ${body.length}`);
    expect(rootedBody(lines)).toEqual([]);
    expect(rootedBody([{ file: 'Seed/BodyDefinition.ts', line: 1, text: `            "  .init({ namespace: '${root.dotted}.X' })",` }])).toEqual(['Seed/BodyDefinition.ts:1']);
  });
});
