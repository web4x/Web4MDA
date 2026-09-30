import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { AttributeModel } from '../src/AttributeModel.js';
import { ClassModel } from '../src/ClassModel.js';
import { DefaultFile } from '../src/DefaultFile.js';
import { DefaultFolder } from '../src/DefaultFolder.js';
import { M1Catalog } from '../src/MOF/M1/M1Catalog.js';
import { NpmPackage } from '../src/NpmPackage.js';
import { UcpComponent } from '../src/UcpComponent.js';
import { UcpUnit } from '../src/UcpUnit.js';
import { Web4MDA } from '../src/Web4MDA.js';

/** AC2 name scan: every catalogued model attribute whose NAME contains `path` (any case, anywhere — `filePath` too). */
class StoredPathNames {
  private classes: ClassModel[] = [];
  constructor() {}
  init(classes: ClassModel[]): this {
    this.classes = classes;
    return this;
  }
  violations(): string[] {
    return this.classes.flatMap((c) => c.attributes.filter((a) => /path/i.test(a.name)).map((a) => `${c.name}.${a.name}`));
  }
}

/**
 * AC2 value scan: no field CARRIES a path — a string value containing `/` — under any name (not smuggled into
 * `description`). A URL (`://`) is an address, not a location in our tree: allowed, and PRINTED, never silently skipped.
 */
class StoredPathValues {
  private units: Array<{ owner: string; json: Record<string, unknown> }> = [];
  readonly allowed: string[] = [];
  checked = 0;
  constructor() {}
  init(units: Array<{ owner: string; json: Record<string, unknown> }>): this {
    this.units = units;
    return this;
  }
  /**
   * EXPLICIT allowances, by owner + field (oopPO ruling 2026-09-29): npm's own manifest contract — `main`, `types`
   * and the two verb commands point at repo files by npm's definition, not at our tree. Counted and asserted exercised,
   * never a silent skip. (Inc 3: any of them pointing INTO gen must be derived from the layout.)
   */
  get npmManifest(): string[] {
    return ['NpmPackage.of().main', 'NpmPackage.of().types', 'NpmPackage.of().startCommand', 'NpmPackage.of().testCommand'];
  }
  get total(): number {
    return this.checked + this.allowed.length;
  }
  /**
   * Walks the unit data NESTED (eamd-ucp rule 8, 2d04bcb): a top-level-only scan let 91 stored `ImportModel.from`
   * paths through, because they sat inside `imports[]`. Every string leaf is classified under its full key path.
   */
  violations(): string[] {
    const leaves = (key: string, value: unknown): Array<[string, string]> => {
      if (typeof value === 'string') return [[key, value]];
      if (Array.isArray(value)) return value.flatMap((v, i) => leaves(`${key}[${i}]`, v));
      if (value !== null && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => leaves(key === '' ? k : `${key}.${k}`, v));
      return [];
    };
    return this.units.flatMap((u) =>
      leaves('', u.json).flatMap(([key, value]) => {
        if (!value.includes('/')) {
          this.checked += 1;
          return [];
        }
        if (/^https?:\/\/[^/\s]+/.test(value)) {
          this.allowed.push(`${u.owner}.${key} = ${value} [url]`); // a URL must NAME A HOST: https:///x is not one
          return [];
        }
        if (this.npmManifest.includes(`${u.owner}.${key}`)) {
          this.allowed.push(`${u.owner}.${key} = ${value} [npm manifest]`);
          return [];
        }
        const literals = /(^|\.)attributes\[\d+\]\.initializer$/.test(key) ? (value.match(/'[^']*\/[^']*'/g) ?? []) : [];
        if (literals.length > 0 && literals.every((l) => /^'https?:\/\/[^/\s']+/.test(l))) {
          this.allowed.push(`${u.owner}.${key} = ${value} [url]`); // initializer CODE whose only path-like literals are host URLs
          return [];
        }
        if (/(^|\.)methods\[\d+\]\.body\[\d+\]$/.test(key)) {
          this.allowed.push(`${u.owner}.${key} [method body]`); // CODE, not a stored value (spec allowance, counted)
          return [];
        }
        return [`${u.owner}.${key} = ${value}`];
      }),
    );
  }
}

/**
 * AC2 re-parenting, observed BEFORE and AFTER the move (a read-only-after check is hollow: a memoized path passes it).
 * Builds a/b/readme.md, reads every path, moves b under c, reads again; answers every expectation that did not hold.
 */
class ReparentCheck {
  constructor() {}
  init(): this {
    return this;
  }
  violations(): string[] {
    const a = new DefaultFolder().init({ name: 'a' });
    const b = new DefaultFolder().init({ name: 'b' });
    const c = new DefaultFolder().init({ name: 'c' });
    const readme = new DefaultFile().init({ name: 'readme.md' });
    a.add(b.add(readme));
    const seen = [
      ['before b.path', b.path, 'a/b'],
      ['before readme.path', readme.path, 'a/b/readme.md'],
      ['before readme.breadcrumb', readme.breadcrumb.map((f) => f.name).join(','), 'a,b,readme.md'],
    ];
    c.add(b);
    seen.push(
      ['after b.path', b.path, 'c/b'],
      ['after readme.path', readme.path, 'c/b/readme.md'],
      ['after readme.breadcrumb', readme.breadcrumb.map((f) => f.name).join(','), 'c,b,readme.md'],
    );
    return seen.filter(([, got, want]) => got !== want).map(([what, got, want]) => `${what}: ${got} (want ${want})`);
  }
}

describe('UcpComponent — paths are DERIVED (spec/eamd-ucp.md rule 1, AC2)', () => {
  it('AC2 — no model stores a path under ANY name: the catalog attribute scan (/path/i, anywhere in the name) is empty', () => {
    expect(new StoredPathNames().init(new M1Catalog().init().classes()).violations()).toEqual([]);
  });

  it('AC2 name scan is failable: a seeded `filePath` attribute is RED, named', () => {
    const classes = new M1Catalog().init().classes();
    const seeded = classes.find((c) => c.name === 'FileModel');
    if (seeded === undefined) throw new Error('fixture: FileModel');
    seeded.attributes.push(new AttributeModel().init({ name: 'filePath', type: '', visibility: 'public', initializer: "''" }));
    expect(new StoredPathNames().init(classes).violations()).toEqual(['FileModel.filePath']);
  });

  it('AC2 — no field CARRIES a path value: every catalogued concrete model, the real sample tree and NpmPackage.of() (URL + npm manifest fields = named, counted allowances)', async () => {
    const units: Array<{ owner: string; json: Record<string, unknown> }> = [];
    for (const c of new M1Catalog().init().classes().filter((m) => m.name.endsWith('Model') && !m.isAbstract)) {
      const ctor = ((await import(pathToFileURL(`src/${c.sourceUnit}.ts`).href)) as Record<string, new () => { toJSON(): Record<string, unknown> }>)[c.name];
      if (ctor !== undefined) units.push({ owner: c.name, json: new ctor().toJSON() });
    }
    const sample = new Web4MDA().init().sample();
    for (const u of [sample, ...sample.children]) if (u instanceof UcpComponent) units.push({ owner: `sample:${u.name}`, json: JSON.parse(JSON.stringify(u.unit)) as Record<string, unknown> });
    units.push({ owner: 'NpmPackage.of()', json: JSON.parse(JSON.stringify(NpmPackage.of().unit)) as Record<string, unknown> });
    // the catalog's REAL unit data, nested — never only defaults (2d04bcb): every ClassModel with its imports, members, bodies
    for (const c of new M1Catalog().init().classes()) units.push({ owner: `catalog:${c.name}`, json: JSON.parse(JSON.stringify(c)) as Record<string, unknown> });
    const scan = new StoredPathValues().init(units);
    expect(scan.violations()).toEqual([]);
    expect(units.length).toBeGreaterThan(10); // the scan saw real data, not an empty list
    // every allowance is EXERCISED and NAMED — never a silent skip: each npm manifest field was met carrying a path, and a URL was met
    const allowedFields = scan.allowed.map((x) => x.split(' = ')[0]);
    for (const field of scan.npmManifest) expect(allowedFields, field).toContain(field);
    expect(scan.allowed.filter((x) => x.endsWith('[npm manifest]'))).toHaveLength(scan.npmManifest.length);
    expect(scan.allowed.filter((x) => x.endsWith('[url]')).length).toBeGreaterThan(0);
    // CHECKED / ALLOWED / TOTAL — asserted, since passing-test console output is hidden here
    expect(scan.checked).toBeGreaterThan(0);
    expect(scan.total).toBe(scan.checked + scan.allowed.length);
    console.log(`AC2 value scan: CHECKED ${scan.checked} / ALLOWED ${scan.allowed.length} / TOTAL ${scan.total} — ${scan.allowed.join(' | ')}`);
  });

  it('AC2 value scan is failable: a path smuggled into `description` is RED, named', () => {
    const smuggled = new DefaultFile().init({ name: 'readme.md', description: 'sample/readme.md' });
    expect(new StoredPathValues().init([{ owner: 'readme.md', json: JSON.parse(JSON.stringify(smuggled.unit)) as Record<string, unknown> }]).violations()).toEqual(['readme.md.description = sample/readme.md']);
  });

  it('path and breadcrumb are derived from the parent chain; a root is its own name', () => {
    const a = new DefaultFolder().init({ name: 'a' });
    const readme = new DefaultFile().init({ name: 'readme.md' });
    a.add(readme);
    expect([a.path, readme.path, readme.parent]).toEqual(['a', 'a/readme.md', a]);
  });

  it('AC2 — re-parenting changes path and breadcrumb of EVERY descendant, observed BEFORE and AFTER the move', () => {
    expect(new ReparentCheck().init().violations()).toEqual([]);
  });

  it('AC2 re-parenting is failable against the REAL class: memoizing UcpUnit.prototype.path (where path lives since UcpUnit extends File) makes the check RED', () => {
    const real = Object.getOwnPropertyDescriptor(UcpUnit.prototype, 'path');
    const get = real?.get;
    if (real === undefined || get === undefined) throw new Error('fixture: UcpUnit.path getter');
    const memo = new WeakMap<object, string>();
    Object.defineProperty(UcpUnit.prototype, 'path', {
      configurable: true,
      get(this: UcpUnit): string {
        if (!memo.has(this)) memo.set(this, get.call(this) as string); // the seed: a path captured once and kept
        return memo.get(this) ?? '';
      },
    });
    let violations: string[] = [];
    try {
      violations = new ReparentCheck().init().violations();
    } finally {
      Object.defineProperty(UcpUnit.prototype, 'path', real);
    }
    expect(violations).toEqual(['after b.path: a/b (want c/b)', 'after readme.path: a/b/readme.md (want c/b/readme.md)']);
    expect(new ReparentCheck().init().violations()).toEqual([]); // restored: the real class is green again
  });
});

describe('UcpComponent — the value-scan ALLOWANCES are named and failable (oopPO ruling 2026-09-29)', () => {
  it('a path in an npm field NOT on the named list is RED; the same value on a listed field is ALLOWED and counted', () => {
    const scan = new StoredPathValues().init([
      { owner: 'NpmPackage.of()', json: { main: 'dist/X.js', bin: 'dist/cli.js' } },
    ]);
    expect(scan.violations()).toEqual(['NpmPackage.of().bin = dist/cli.js']);
    expect(scan.allowed).toEqual(['NpmPackage.of().main = dist/X.js [npm manifest]']);
    expect([scan.checked, scan.allowed.length, scan.total]).toEqual([0, 1, 1]);
  });

  it('the scan walks NESTED data: a stored path inside an array of objects is SEEN (the 91 ImportModel.from hole) — RED', () => {
    const scan = new StoredPathValues().init([{ owner: 'C', json: { imports: [{ name: 'X', declaredBy: 'X' }, { name: 'Y', from: './Y.js' }], methods: [{ body: ['return a / b;'] }] } }]);
    expect(scan.violations()).toEqual(['C.imports[1].from = ./Y.js']);
    expect(scan.allowed).toEqual(['C.methods[0].body[0] [method body]']);
  });

  it('an attribute INITIALIZER is allowed only when every path-like literal in it is a host URL — a smuggled path literal is RED', () => {
    const ok = "env['X'] ?? 'http://localhost:8089'";
    const smuggled = "env['X'] ?? 'gen/ts/X.js'";
    const scan = new StoredPathValues().init([{ owner: 'M', json: { attributes: [{ initializer: ok }, { initializer: smuggled }] } }]);
    expect(scan.violations()).toEqual([`M.attributes[1].initializer = ${smuggled}`]);
    expect(scan.allowed).toEqual([`M.attributes[0].initializer = ${ok} [url]`]);
  });

  it('the URL allowance is http/https WITH A HOST ONLY: a file: URL or a host-less https:///x is a filesystem path — RED (oopTester finding A, oopPO inc-3)', () => {
    const scan = new StoredPathValues().init([{ owner: 'X', json: { a: 'file:///x', b: 'https://example.com/p', c: 'https:///x' } }]);
    expect(scan.violations()).toEqual(['X.a = file:///x', 'X.c = https:///x']); // a URL with no HOST is a path in disguise — RED
    expect(scan.allowed).toEqual(['X.b = https://example.com/p [url]']);
  });
});
