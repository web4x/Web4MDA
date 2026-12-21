// test-subject: M1Catalog — H5m-3 rev 3: subject by ASSERTIONS
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../src/ts/EAM/layer2/M1Catalog.js';

/**
 * File/Folder units migration gate (plan spec/plans/2026-10-01-file-units-integration.md, MA1-MA4) — oopTester.
 * Replaces FileUnitsMigrationM1 (346bccf, MA3 loosened in 200b4ae). The ONLY ground truth for owner, layer and type is
 * the `## Target` placement tables of ALL specs (oopPO ruling (2), plan c7e7faf50: AC24 records its OWN placement in
 * spec/bootstrap.md), FOUND by scanning spec/ — never a hand list of files — and PARSED here: no hand list of owners,
 * units or types. A placement table is an EXACT `## Target` section whose table header starts with `Unit`; prose such as
 * `## Target direction`, or a layout block under `## Target`, contributes nothing. The one explicit input is each
 * increment's CLAIM (which units it moved): M1 the Node pair, M2 the Browser pair. A unit with a role-less containedBy
 * that the Target table does not place in that owner is a STRAY — RED, whatever increment we are in.
 * Every observation is derived from the real catalog model / real tree, never a source grep. MA5 = the spec-12 AC2/AC3
 * gates; MA6/MA7 are before/after comparisons measured in the gate run.
 */
const SPECS = 'spec'; // scanned: every .md under it
const MOVED_BY = { M1: ['NodeJSFile', 'NodeJSFolder'], M2: ['BrowserFile', 'BrowserFolder'], M3: ['FileServer', 'FileServerModel'] } as const; // the increments' claims
const MOVED: string[] = Object.values(MOVED_BY).flat();

/** One row of the plan's Target table: where a unit lives, at which layer, as which type. */
class TargetRow {
  unit = '';
  owner = '';
  layer = '';
  superclass = '';
  interfaces: string[] = [];
  /** A `(+ X)` unit of a row: the plan states no type for it — it is the row's main unit's BOUND model (`UcpComponent<X>`). */
  boundBy = '';
  constructor() {}
}

/** Every `## Target` placement table of every spec, found by scanning `spec/` (the gate's oracle). */
class PlanTarget {
  private rows: TargetRow[] = [];
  private files: string[] = [];
  constructor() {}
  init(root: string = SPECS): this {
    for (const path of this.specs(root)) {
      const lines = readFileSync(path, 'utf8').split('\n');
      const before = this.rows.length;
      // EVERY exact `## Target` section of the file: never only the first, never a prefix match (`## Target direction`)
      lines.forEach((line, at) => {
        if (/^## Target\s*$/.test(line)) this.parse(lines.slice(at + 1));
      });
      if (this.rows.length > before) this.files.push(path);
    }
    return this;
  }
  /** Every .md under the spec root (a derived walk, never a hand list). */
  private specs(dir: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) return this.specs(path);
      return path.endsWith('.md') ? [path] : [];
    });
  }
  /** The rows of ONE `## Target` section: only rows under a table header whose first cell is `Unit`. */
  private parse(section: string[]): void {
    let placement = false;
    for (const line of section) {
      if (/^## /.test(line)) break;
      const cells = line.split('|').slice(1, -1).map((c) => c.trim());
      if (cells[0] === 'Unit') {
        placement = true;
        continue;
      }
      if (!placement || cells.length < 4 || /^-+$/.test(cells[0] ?? '')) continue;
      const [unitCell = '', ownerCell = '', layerCell = '', typeCell = ''] = cells;
      const owner = /\*\*(\w+)\*\*/.exec(ownerCell)?.[1] ?? '';
      const names = [...unitCell.matchAll(/`(\w+)`/g)].map((m) => m[1] ?? '');
      const layers = [...layerCell.matchAll(/(\d)/g)].map((m) => m[1] ?? '');
      names.forEach((name, i) => {
        const row = new TargetRow();
        row.unit = name;
        row.owner = owner;
        row.layer = i === 0 ? (layers[0] ?? '') : (/model (\d)/.exec(layerCell)?.[1] ?? layers[0] ?? '');
        if (i === 0) {
          row.superclass = /extends (\w+)/.exec(typeCell)?.[1] ?? (/`(\w+)/.exec(typeCell)?.[1] ?? '');
          row.interfaces = [...(/implements ([\w, ]+)/.exec(typeCell)?.[1] ?? '').matchAll(/\w+/g)].map((m) => m[0]);
        } else row.boundBy = names[0] ?? ''; // the type column describes the main unit only — never copy it onto the + unit
        this.rows.push(row);
      });
    }
  }
  get units(): TargetRow[] {
    return this.rows;
  }
  /** The specs that contributed placement rows (derived, never listed). */
  get sources(): string[] {
    return this.files;
  }
  /** Units placed by more than one row, across all specs: an ambiguous placement. */
  get duplicates(): string[] {
    const seen = new Set<string>();
    const twice = new Set<string>();
    for (const r of this.rows) (seen.has(r.unit) ? twice : seen).add(r.unit);
    return [...twice];
  }
  row(unit: string): TargetRow | undefined {
    return this.rows.find((r) => r.unit === unit);
  }
}

const plan = new PlanTarget().init();
const catalog = new M1Catalog().init();
const classes = catalog.classes();
const layout = catalog.homeLayout('');
const model = (name: string) => classes.find((c) => c.name === name);
const bare = (type: string): string => type.replace(/<.*>$/, '');
const containedBy = (name: string) => (model(name)?.relationships ?? []).filter((r) => r.kind === 'containedBy' && r.name === '');

/** The component directories under a root, by name -> path: a directory that holds a `latest` version (derived walk). */
const components = (dir: string, out = new Map<string, string>()): Map<string, string> => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (entry === 'node_modules' || entry.startsWith('.') || !statSync(path).isDirectory()) continue;
    if (existsSync(join(path, 'latest'))) out.set(entry, path);
    if (entry !== 'latest') components(path, out);
  }
  return out;
};

describe('File/Folder migration · oracle: the plan Target table (oopTester)', () => {
  it('the parsed Target table is populated and places every moved unit (never a hollow green on an empty parse)', () => {
    expect(plan.sources.length, 'specs with a placement Target table (scanned)').toBeGreaterThanOrEqual(1);
    expect(plan.units.length).toBeGreaterThanOrEqual(MOVED.length);
    for (const r of plan.units) expect([r.owner, r.layer], `${r.unit}: owner + layer parsed`).toEqual([expect.stringMatching(/^\w+$/), expect.stringMatching(/^\d$/)]);
    expect(plan.duplicates, 'no unit placed by two Target rows').toEqual([]);
    for (const m of MOVED) expect(plan.row(m)?.owner, `${m} owner in the Target table`).toMatch(/^Default(File|Folder)$/);
    for (const m of MOVED) expect(plan.row(m)?.layer, `${m} layer in the Target table`).toMatch(/^\d$/);
  });
});

describe.each(Object.entries(MOVED_BY))('File/Folder migration %s · MA1-MA4 (oopTester)', (_increment, moved) => {
  it('MA1 — no separate components: no component dir named after a moved unit; its Target owner exists', () => {
    const dirs = components('EAMD.ucp/Components');
    expect(dirs.size).toBeGreaterThan(10);
    for (const m of moved) expect([...dirs.keys()], `component dir ${m}`).not.toContain(m);
    for (const m of moved) expect([...dirs.keys()], `owner ${plan.row(m)?.owner}`).toContain(plan.row(m)?.owner);
  });

  it('MA2 — type preserved: superclass and interfaces as the Target table states, and a UcpUnit by inheritance (from the MODEL)', () => {
    for (const m of moved) {
      const c = model(m);
      const want = plan.row(m);
      expect(c, m).toBeDefined();
      if (want?.boundBy) {
        // the plan states the + unit only as its main unit's bound model: it is still a Model, and still the binder's type argument
        const modelChain: string[] = [];
        for (let k = c; k !== undefined && k.superclass !== ''; k = model(bare(k.superclass))) modelChain.push(bare(k.superclass));
        expect(modelChain, `${m} (bound model) generalization chain`).toContain('Model');
        expect(model(want.boundBy)?.superclass, `${want.boundBy} binds ${m}`).toMatch(new RegExp(`<${m}>$`));
        continue;
      }
      expect(bare(c?.superclass ?? ''), `${m} superclass`).toBe(want?.superclass);
      expect([...(c?.interfaces ?? [])].map(bare).sort(), `${m} interfaces`).toEqual([...(want?.interfaces ?? [])].sort());
      const chain: string[] = [];
      for (let k = c; k !== undefined && k.superclass !== ''; k = model(bare(k.superclass))) chain.push(bare(k.superclass));
      expect(chain, `${m} generalization chain`).toContain('UcpUnit');
    }
  });

  it('MA3 — owned FROM THE RELATIONSHIP: exactly one role-less containedBy to its Target owner, and ownerOf derives it', () => {
    for (const m of moved) {
      expect(containedBy(m).map((r) => r.target), `${m} containedBy`).toEqual([plan.row(m)?.owner]);
      const c = model(m);
      expect(c === undefined ? '' : layout.ownerOf(c), `${m} ownerOf`).toBe(plan.row(m)?.owner);
    }
  });

  it('MA4 — layers hold: the model layer is the Target layer, the held source sits at <owner>/latest/src/ts/EAM/layer<N>, and a layer-4 unit implements Process', () => {
    const dirs = components('EAMD.ucp/Components');
    for (const m of moved) {
      const want = plan.row(m);
      const c = model(m);
      expect(c === undefined ? '' : layout.layerOf(c), `${m} layer`).toBe(`layer${want?.layer}`);
      const ownerDir = dirs.get(want?.owner ?? '') ?? '';
      expect(existsSync(join(ownerDir, 'latest', 'src', 'ts', 'EAM', `layer${want?.layer}`, `${m}.ts`)), `${m} held at ${want?.owner}/…/layer${want?.layer}`).toBe(true);
      if (want?.layer === '4') expect(c?.interfaces.map(bare), `${m} (layer 4) implements Process`).toContain('Process');
    }
  });
});

describe('File/Folder migration · MA3 no STRAY unit (oopTester)', () => {
  it('every class with a role-less containedBy is a Target unit of exactly that owner — derived from the model, judged by the plan', () => {
    const contained = classes.filter((c) => containedBy(c.name).length > 0);
    expect(contained.map((c) => c.name).sort(), 'the moved units are all contained').toEqual(expect.arrayContaining(MOVED));
    for (const c of contained) {
      const ends = containedBy(c.name).map((r) => r.target);
      expect(ends.length, `${c.name}: exactly one role-less containedBy`).toBe(1);
      expect(ends[0], `${c.name}: owner must be its Target-table owner (stray / wrong owner = RED)`).toBe(plan.row(c.name)?.owner);
    }
  });
});
