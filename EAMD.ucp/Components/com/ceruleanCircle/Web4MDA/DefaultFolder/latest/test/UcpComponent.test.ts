// test-subject: DefaultFolder — H5m-3 rev 3: subject by ASSERTIONS
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { AttributeModel } from '../../../latest/src/ts/EAM/layer3/AttributeModel.js';
import { ClassModel } from '../../../latest/src/ts/EAM/layer3/ClassModel.js';
import { DefaultFile } from '../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../src/ts/EAM/layer2/DefaultFolder.js';
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { NodeShell } from '../../../latest/src/ts/EAM/layer2/NodeShell.js';
import { NpmDependency } from '../../../NpmDependency/latest/src/ts/EAM/layer2/NpmDependency.js';
import { NpmPackage } from '../../../NpmPackage/latest/src/ts/EAM/layer2/NpmPackage.js';
import { Package } from '../../../Package/latest/src/ts/EAM/layer2/Package.js';
import { UcpComponent } from '../../../latest/src/ts/EAM/layer2/UcpComponent.js';
import { UcpUnit } from '../../../latest/src/ts/EAM/layer2/UcpUnit.js';
import { Version } from '../../../Version/latest/src/ts/EAM/layer2/Version.js';
import { Web4MDA } from '../../../latest/src/ts/EAM/layer2/Web4MDA.js';
import { Source } from '../../../latest/test/Source.js';
import { Scratch } from '../../../latest/test/Scratch.js';

/** What the pipeline GENERATES (spec 12 rule 6 a) — output, never scanned as a hand-written source. */
const GENERATOR = new M1Catalog().init();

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
  /**
   * EXPLICIT allowances, by owner + field (oopPO ruling 2026-12-21, AC24): a CONTAINER IMAGE reference
   * (`[registry/]namespace/name:tag` or `@sha256:<digest>`) is resolved by the image registry — an address like a URL's
   * host, never a location in our tree, so there is no layout to derive it from. Allowed ONLY for these fields AND only
   * if the value obeys the reference grammar with an explicit tag or digest: a tree path stored here stays RED.
   */
  get containerImages(): string[] {
    return ['PlantUmlServerModel.image'];
  }
  isContainerImage(value: string): boolean {
    const component = '[a-z0-9]+(?:(?:[._]|__|-+)[a-z0-9]+)*';
    return new RegExp(`^(?:[a-z0-9.-]+(?::\\d+)?/)?${component}(?:/${component})+(?::[\\w][\\w.-]{0,127}|@sha256:[0-9a-f]{64})$`).test(value);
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
        // the same field as the model's value OR as its catalogued initializer (named by the attribute, never its index)
        const initializerOf = /^attributes\[(\d+)\]\.initializer$/.exec(key);
        const attributeName = initializerOf === null ? undefined : (u.json['attributes'] as Array<{ name?: string }> | undefined)?.[Number(initializerOf[1])]?.name;
        const field = attributeName === undefined ? `${u.owner}.${key}` : `${u.owner.replace(/^catalog:/, '')}.${attributeName}`;
        const literal = attributeName === undefined ? value : /^'([^']*)'$/.exec(value)?.[1];
        if (this.containerImages.includes(field) && literal !== undefined && this.isContainerImage(literal)) {
          this.allowed.push(`${u.owner}.${key} = ${value} [container image]`);
          return [];
        }
        const literals = /(^|\.)attributes\[\d+\]\.initializer$/.test(key) ? (value.match(/'[^']*\/[^']*'/g) ?? []) : [];
        if (literals.length > 0 && literals.every((l) => /^'https?:\/\/[^/\s']+/.test(l))) {
          this.allowed.push(`${u.owner}.${key} = ${value} [url]`); // initializer CODE whose only path-like literals are host URLs
          return [];
        }
        if (/(^|\.)description$/.test(key)) {
          // a DESCRIPTION may cite a spec as a stable doc reference (oopPO RED-5 ruling, plan d729ecd I4): every path-like
          // token must be `spec/<name>.md` AND resolve — a renamed spec REDs; any source/component path stays RED
          const paths = (value.match(/[\w.@-]*\/[\w./@-]*/g) ?? []).map((p) => p.replace(/[.,;:]+$/, ''));
          if (paths.length > 0 && paths.every((p) => /^spec\/[\w.-]+\.md$/.test(p) && existsSync(p))) {
            this.allowed.push(`${u.owner}.${key} = ${paths.join(', ')} [spec ref]`);
            return [];
          }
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
      const ctor = ((await import(pathToFileURL(new Source().init().of(c.name)).href)) as Record<string, new () => { toJSON(): Record<string, unknown> }>)[c.name];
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
    expect(scan.allowed.filter((x) => x.endsWith('[spec ref]')).length).toBeGreaterThan(0); // the RED-5 allowance is exercised by the real catalog
    // the container-image allowance is exercised by BOTH forms of the one field: the model's value and its catalogued initializer
    expect(scan.allowed.filter((x) => x.endsWith('[container image]'))).toEqual([
      'PlantUmlServerModel.image = plantuml/plantuml-server:jetty [container image]',
      "catalog:PlantUmlServerModel.attributes[2].initializer = 'plantuml/plantuml-server:jetty' [container image]",
    ]);
    // CHECKED / ALLOWED / TOTAL — asserted, since passing-test console output is hidden here
    expect(scan.checked).toBeGreaterThan(0);
    expect(scan.total).toBe(scan.checked + scan.allowed.length);
    console.log(`AC2 value scan: CHECKED ${scan.checked} / ALLOWED ${scan.allowed.length} / TOTAL ${scan.total} — ${scan.allowed.join(' | ')}`);
  });

  it('AC2 value scan is failable: a path smuggled into `description` is RED, named', () => {
    const smuggled = new DefaultFile().init({ name: 'readme.md', description: 'sample/readme.md' });
    expect(new StoredPathValues().init([{ owner: 'readme.md', json: JSON.parse(JSON.stringify(smuggled.unit)) as Record<string, unknown> }]).violations()).toEqual(['readme.md.description = sample/readme.md']);
  });

  it('AC2 container-image allowance is failable: a tree path in the allowed field, an untagged ref, or the ref in another field is RED, named', () => {
    const units = [
      { owner: 'PlantUmlServerModel', json: { image: 'sample/readme.md' } }, // a tree path smuggled into the allowed field
      { owner: 'PlantUmlServerModel', json: { container: 'plantuml/plantuml-server:jetty' } }, // the ref in a field NOT on the list
      { owner: 'OtherModel', json: { image: 'plantuml/plantuml-server:jetty' } }, // the field name on another owner
      { owner: 'catalog:PlantUmlServerModel', json: { attributes: [{ name: 'image', initializer: "'src/ts/x.ts'" }] } }, // a path as initializer
    ];
    const scan = new StoredPathValues().init(units);
    expect(scan.violations()).toEqual([
      'PlantUmlServerModel.image = sample/readme.md',
      'PlantUmlServerModel.container = plantuml/plantuml-server:jetty',
      'OtherModel.image = plantuml/plantuml-server:jetty',
      "catalog:PlantUmlServerModel.attributes[0].initializer = 'src/ts/x.ts'",
    ]);
    expect(scan.allowed).toEqual([]);
    expect([scan.isContainerImage('plantuml/plantuml-server'), scan.isContainerImage('plantuml/plantuml-server:jetty')]).toEqual([false, true]); // a tag or digest is REQUIRED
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
  it('[spec ref] is NARROW and failable: a description citing a spec that RESOLVES is allowed; a missing spec, a source path, a mixed one, or a spec path in a non-description field is RED', () => {
    const scan = new StoredPathValues().init([
      { owner: 'A', json: { description: 'typed graph (spec/ior.md): the string at the boundary' } },
      { owner: 'B', json: { description: 'see spec/nowhere.md rule 1' } },
      { owner: 'C', json: { description: 'generated into Ior/latest/src/' } },
      { owner: 'D', json: { description: 'spec/ior.md and src/X.ts' } },
      { owner: 'E', json: { name: 'spec/ior.md' } },
    ]);
    expect(scan.violations()).toEqual([
      'B.description = see spec/nowhere.md rule 1',
      'C.description = generated into Ior/latest/src/',
      'D.description = spec/ior.md and src/X.ts',
      'E.name = spec/ior.md',
    ]);
    expect(scan.allowed).toEqual(['A.description = spec/ior.md [spec ref]']);
  });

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

/**
 * ucp.md T6 as ruled 2026-09-30 (Tron): a container's `children` is NEVER a filtered view — everything held is SEEN.
 * The probe holds a Version AND a plain folder in a component and asks whether `children` shows both.
 */
class HeldAreSeen {
  constructor() {}
  init(): this {
    return this;
  }
  violations(ctor: new () => UcpComponent): string[] {
    const container = new ctor();
    const folder = new DefaultFolder().init({
      name: 'probe',
    });
    container.add(folder);
    const version = Version.latest(container); // attaches through add() — the ONE path
    const missing = [folder, version].filter((held) => !container.children.includes(held));
    const out = missing.map((held) => `${ctor.name}: holds ${held.constructor.name} '${held.name}' but its children HIDE it`);
    // ONE attach path, measured on the REAL getter (oopTester on 7a7304c): a push through `children` must THROW and
    // leave the held set untouched — a live array would admit a unit PAST add()'s refusal
    const before = container.children.length;
    let threw = false;
    try {
      (container.children as UcpUnit[]).push(new NodeShell().init()); // the cast is the PROBE's: it asks the runtime, not tsc
    } catch {
      threw = true;
    }
    if (!threw) out.push(`${ctor.name}: children ACCEPTS a push — a second attach path past add()`);
    if (container.children.length !== before) out.push(`${ctor.name}: a push through children CHANGED what it holds (${before} -> ${container.children.length})`);
    return out;
  }
}

/**
 * ONE attach path (ucp.md T6): the folder tree is written ONLY in UcpComponent.add — `heldUnits` mutated or a `parent`
 * assigned anywhere else is a second path that can bypass a narrowed add's refusal. This scan sees SPELLINGS in src
 * only; it was blind to the live array `children` handed to ANY caller (7a7304c) — the runtime probe (HeldAreSeen)
 * owns that hazard on every real class. Strings and comments are consumed
 * by a per-line tokenizer first, so a MODELLED body string (the catalog's `'this.heldUnits.push(child);'`) is not a site.
 */
class AttachSites {
  constructor() {}
  init(): this {
    return this;
  }
  in(files: string[]): string[] {
    const out: string[] = [];
    for (const file of files) {
      let method = '';
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((raw, i) => {
          const line = raw.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\/\/.*$/g, (t) => (t.startsWith('//') ? '' : `${t[0]}${t[0]}`));
          const declared = /^\s+(?:static |override |async |private |protected |public )*(?:get |set )?(\w+)\(/.exec(line);
          if (declared !== null) method = declared[1] ?? '';
          if (/\.parent\s*=[^=]|heldUnits\s*(=[^=]|\.(push|unshift|splice)\()|\.children\.(push|unshift|splice)\(/.test(line)) out.push(`${file}:${i + 1} in ${method}()`);
        });
    }
    return out;
  }
  sources(root = 'EAMD.ucp/Components'): string[] {
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (new M1Catalog().isScratch(`${root}/${e.name}`) ? [] : this.sources(`${root}/${e.name}`)) : e.name.endsWith('.ts') ? [`${root}/${e.name}`] : [])).filter((f) => !f.includes('/latest/test/') && !GENERATOR.isGenerated(f));
  }
}

describe('ucp.md T6 (Tron 2026-09-30): children NEVER filtered · ONE attach path · named views', () => {
  it('every concrete catalogued UcpComponent SHOWS everything it holds — its Version included (derived from the catalog, loaded at runtime)', async () => {
    const probe = new HeldAreSeen().init();
    const checked: string[] = [];
    const violations: string[] = [];
    const catalog = new M1Catalog().init();
    // the placed unit too (oopPO): M1Catalog extends UcpComponent but is not in classes() — coverage must never rest on
    // the incidental fact that it does not override children
    const units = [...catalog.classes(), catalog.placedModel()];
    expect(units.some((m) => m.name === 'M1Catalog')).toBe(true);
    for (const c of units.filter((m) => !m.isAbstract && !m.isInterface)) {
      const ctor = ((await import(pathToFileURL(new Source().init().of(c.name)).href)) as Record<string, unknown>)[c.name];
      if (typeof ctor !== 'function' || !(ctor.prototype instanceof UcpComponent)) continue;
      violations.push(...probe.violations(ctor as new () => UcpComponent));
      checked.push(c.name);
    }
    expect(checked.length).toBeGreaterThan(20); // derived above; this guard only stops a vacuous pass
    expect(checked).toContain('M1Catalog'); // the placed unit was PROBED, not merely listed
    expect(violations).toEqual([]);
  }, 9000);

  it('is failable: a LIVE children getter (the 7a7304c shape: `return this.heldUnits`) is REPORTED — the push lands past add() (seed -> RED)', () => {
    class Live extends UcpComponent {
      override get children(): readonly UcpUnit[] {
        return this.heldUnits; // the seed: hand out the held array itself
      }
      protected override defaultModel(): never {
        throw new Error('probe');
      }
    }
    expect(new HeldAreSeen().init().violations(Live)).toEqual(['Live: children ACCEPTS a push — a second attach path past add()', 'Live: a push through children CHANGED what it holds (2 -> 3)']);
  });

  it('is failable: a FILTERING children getter (the pre-2026-09-30 Package/NpmPackage shape) is REPORTED (seed -> RED)', () => {
    class Filtering extends UcpComponent {
      override get children(): readonly UcpUnit[] {
        return Object.freeze(super.children.filter((c) => !(c instanceof Version))); // the seed: hide the Version (frozen: only the HIDING is seeded)
      }
      protected override defaultModel(): never {
        throw new Error('probe');
      }
    }
    expect(new HeldAreSeen().init().violations(Filtering)).toEqual(["Filtering: holds Version 'latest' but its children HIDE it"]);
  });

  it('ONE attach path: the folder tree is written only inside UcpComponent.add (derived scan over every src file)', () => {
    const sites = new AttachSites().init();
    const files = sites.sources();
    expect(files.length).toBeGreaterThan(60);
    expect(sites.in(files).map((s) => s.replace(/:\d+ in /, ' in '))).toEqual(['EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpComponent.ts in add()', 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpComponent.ts in add()']); // WHERE, not which line
  });

  it('ONE attach path is failable: a second path — a parent assignment, a heldUnits write, a push onto a children view — is SEEN (seed -> RED)', () => {
    const dir = new Scratch().at(import.meta.url).fixture('web4mda-attach');
    try {
      writeFileSync(
        `${dir}/Sneaky.ts`,
        "export class Sneaky {\n  attach(u) {\n    u.parent = this;\n  }\n  hold(u) {\n    this.heldUnits.splice(0, 0, u);\n  }\n  lose(u) {\n    this.children.push(u);\n  }\n  data() {\n    return 'this.heldUnits.push(x); x.parent = y'; // a STRING is not a site\n  }\n}\n",
      );
      expect(new AttachSites().init().in([`${dir}/Sneaky.ts`]).map((s) => s.replace(`${dir}/`, ''))).toEqual(['Sneaky.ts:3 in attach()', 'Sneaky.ts:6 in hold()', 'Sneaky.ts:9 in lose()']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('named views: Package.components = its sub-components (not its Versions); NpmPackage.dependencies is its OWN relationship, never in children', () => {
    const pkg = new Package().init();
    const sub = new DefaultFolder().init({
      name: 'Sub',
    });
    pkg.add(sub);
    const latest = Version.latest(pkg);
    expect(pkg.children).toEqual([sub, latest]); // everything held, in attach order
    expect(pkg.components).toEqual([sub]);
    const npm = NpmPackage.of();
    const npmLatest = Version.latest(npm); // the layout gives every component a Version — the one NpmPackage used to HIDE
    expect(npm.children).toEqual([npmLatest]);
    expect(npm.dependencies.length).toBeGreaterThan(0);
    expect(npm.dependencies.every((d) => d instanceof NpmDependency)).toBe(true);
    expect(npm.children.some((c) => c instanceof NpmDependency)).toBe(false);
    expect(Version.latest(npm)).toBe(npmLatest); // check-before-create FINDS it now (a hiding children made it mint a 2nd)
  });
});
