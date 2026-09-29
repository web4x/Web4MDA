import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { AttributeModel } from '../src/AttributeModel.js';
import { ClassModel } from '../src/ClassModel.js';
import { DefaultFile } from '../src/DefaultFile.js';
import { DefaultFolder } from '../src/DefaultFolder.js';
import { M1Catalog } from '../src/MOF/M1/M1Catalog.js';
import { UcpComponent } from '../src/UcpComponent.js';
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
  constructor() {}
  init(units: Array<{ owner: string; json: Record<string, unknown> }>): this {
    this.units = units;
    return this;
  }
  violations(): string[] {
    return this.units.flatMap((u) =>
      Object.entries(u.json).flatMap(([key, value]) => {
        if (typeof value !== 'string' || !value.includes('/')) return [];
        if (value.includes('://')) {
          this.allowed.push(`${u.owner}.${key} = ${value} [url]`);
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

  it('AC2 — no field CARRIES a path value: every catalogued concrete model and the real sample tree (URLs printed as allowed)', async () => {
    const units: Array<{ owner: string; json: Record<string, unknown> }> = [];
    for (const c of new M1Catalog().init().classes().filter((m) => m.name.endsWith('Model') && !m.isAbstract)) {
      const ctor = ((await import(pathToFileURL(`src/${c.name}.ts`).href)) as Record<string, new () => { toJSON(): Record<string, unknown> }>)[c.name];
      if (ctor !== undefined) units.push({ owner: c.name, json: new ctor().toJSON() });
    }
    const sample = new Web4MDA().init().sample();
    for (const u of [sample, ...sample.children]) if (u instanceof UcpComponent) units.push({ owner: `sample:${u.name}`, json: JSON.parse(JSON.stringify(u.unit)) as Record<string, unknown> });
    const scan = new StoredPathValues().init(units);
    expect(scan.violations()).toEqual([]);
    expect(units.length).toBeGreaterThan(10); // the scan saw real data, not an empty list
    expect(scan.allowed.length).toBeGreaterThan(0); // the allowance is exercised and SHOWN, never a silent skip
    expect(scan.allowed.every((x) => x.endsWith('[url]'))).toBe(true);
    console.log(`AC2 value scan: ${units.length} units, allowed: ${scan.allowed.join(' | ') || 'none'}`);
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

  it('AC2 re-parenting is failable against the REAL class: memoizing UcpComponent.prototype.path makes the check RED', () => {
    const real = Object.getOwnPropertyDescriptor(UcpComponent.prototype, 'path');
    const get = real?.get;
    if (real === undefined || get === undefined) throw new Error('fixture: UcpComponent.path getter');
    const memo = new WeakMap<object, string>();
    Object.defineProperty(UcpComponent.prototype, 'path', {
      configurable: true,
      get(this: UcpComponent): string {
        if (!memo.has(this)) memo.set(this, get.call(this) as string); // the seed: a path captured once and kept
        return memo.get(this) ?? '';
      },
    });
    let violations: string[] = [];
    try {
      violations = new ReparentCheck().init().violations();
    } finally {
      Object.defineProperty(UcpComponent.prototype, 'path', real);
    }
    expect(violations).toEqual(['after b.path: a/b (want c/b)', 'after readme.path: a/b/readme.md (want c/b/readme.md)']);
    expect(new ReparentCheck().init().violations()).toEqual([]); // restored: the real class is green again
  });
});
