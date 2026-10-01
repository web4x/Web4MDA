import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/**
 * File/Folder units migration — M1 gate (plan spec/plans/2026-10-01-file-units-integration.md, MA1-MA4) — oopTester.
 * M1 SCOPE (oopPO gate order): the two Node units move into their owners — NodeJSFile -> DefaultFile, NodeJSFolder ->
 * DefaultFolder. The Browser pair and FileServer are M2/M3 and are NOT asserted here.
 * Oracle law: every observation is DERIVED from the real catalog model / the real tree — never a source grep. The only
 * literals are the AC literals the spec states (owner and pre-migration type of each moved class).
 * MA5 (AC2/AC3 hold at the new paths) is gated by the existing spec-12 AC2/AC3 tests; MA6/MA7 compare BEFORE vs AFTER
 * commits and are measured by the gate run, not by a single-commit test.
 */
const OWNER: Record<string, string> = { NodeJSFile: 'DefaultFile', NodeJSFolder: 'DefaultFolder' }; // spec MA3, restricted to M1
const TYPE: Record<string, { superclass: string; interfaces: string[] }> = {
  // spec MA2: the pre-migration values (measured on the model at d27de80, quoted in the AC)
  NodeJSFile: { superclass: 'DefaultFile', interfaces: [] },
  NodeJSFolder: { superclass: 'DefaultFolder', interfaces: [] },
};
const MOVED = Object.keys(OWNER);

const catalog = new M1Catalog().init();
const classes = catalog.classes();
const layout = catalog.homeLayout('');
const model = (name: string) => classes.find((c) => c.name === name);
const bare = (type: string): string => type.replace(/<.*>$/, '');
const containedBy = (name: string) => (model(name)?.relationships ?? []).filter((r) => r.kind === 'containedBy' && r.name === '');

/** Every component directory under Components/: a directory that holds a `latest` version — derived by walking the tree. */
const componentDirs = (dir: string, out: string[] = []): string[] => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (entry === 'node_modules' || entry.startsWith('.') || !statSync(path).isDirectory()) continue;
    if (existsSync(join(path, 'latest'))) out.push(entry);
    if (entry !== 'latest') componentDirs(path, out);
  }
  return out;
};

describe('File/Folder migration M1 · MA1-MA4 (oopTester, plan 2026-10-01)', () => {
  it('MA1 — no separate components: a derived scan of Components/ finds NO component dir named after a moved Node unit; the owners exist', () => {
    const components = componentDirs('Components');
    expect(components.length).toBeGreaterThan(10); // populated subject, never a hollow green on an empty scan
    for (const moved of MOVED) expect(components, `component dir ${moved}`).not.toContain(moved);
    for (const owner of new Set(Object.values(OWNER))) expect(components, `owner ${owner}`).toContain(owner);
  });

  it('MA2 — type preserved: each moved class keeps its pre-migration generalization and interfaces, and is a UcpUnit by inheritance (judged from the MODEL)', () => {
    for (const moved of MOVED) {
      const c = model(moved);
      expect(c, moved).toBeDefined();
      expect(bare(c?.superclass ?? ''), `${moved} superclass`).toBe(TYPE[moved]?.superclass);
      expect([...(c?.interfaces ?? [])].map(bare).sort(), `${moved} interfaces`).toEqual(TYPE[moved]?.interfaces);
      const chain: string[] = [];
      for (let k = c; k !== undefined && k.superclass !== ''; k = model(bare(k.superclass))) chain.push(bare(k.superclass));
      expect(chain, `${moved} generalization chain`).toContain('UcpUnit');
    }
  });

  it('MA3 — owned FROM THE RELATIONSHIP: exactly one containedBy to its owner, ownerOf derives that owner, and each owner\'s unit set is exactly its moved classes', () => {
    for (const moved of MOVED) {
      const ends = containedBy(moved);
      expect(ends.map((r) => r.target), `${moved} containedBy`).toEqual([OWNER[moved]]);
      const c = model(moved);
      expect(c === undefined ? '' : layout.ownerOf(c), `${moved} ownerOf`).toBe(OWNER[moved]);
    }
    for (const owner of new Set(Object.values(OWNER))) {
      const units = classes.filter((k) => containedBy(k.name).some((r) => r.target === owner)).map((k) => k.name).sort();
      // M1's units are ALL there; anything else must be a LATER increment's planned unit of THIS owner (plan 2026-10-01 Target table) — a stray unit stays RED
      const later: Record<string, string[]> = { DefaultFile: ['BrowserFile'], DefaultFolder: ['BrowserFolder', 'FileServer', 'FileServerModel'] };
      expect(units.filter((u) => !MOVED.includes(u) && !(later[owner] ?? []).includes(u)), `unit set of ${owner}: no unit outside the plan`).toEqual([]);
      for (const m of MOVED.filter((x) => OWNER[x] === owner)) expect(units, `unit set of ${owner} holds ${m}`).toContain(m);
    }
  });

  it('MA4 — layers hold: each moved unit is layer 2 by its model AND its held source sits at <owner>/latest/src/ts/EAM/layer2/<Name>.ts', () => {
    for (const moved of MOVED) {
      const c = model(moved);
      expect(c === undefined ? '' : layout.layerOf(c), `${moved} layer`).toBe('layer2');
      const owner = OWNER[moved] ?? '';
      const ownerDir = componentDirs('Components').length > 0 ? findComponent('Components', owner) : '';
      expect(ownerDir, `${owner} dir`).not.toBe('');
      expect(existsSync(join(ownerDir, 'latest', 'src', 'ts', 'EAM', 'layer2', `${moved}.ts`)), `${moved} at ${owner}/…/EAM/layer2`).toBe(true);
    }
  });
});

/** The path of the component directory with this name, found by walking the tree ('' if absent). */
function findComponent(dir: string, name: string): string {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (entry === 'node_modules' || entry.startsWith('.') || !statSync(path).isDirectory()) continue;
    if (entry === name && existsSync(join(path, 'latest'))) return path;
    if (entry !== 'latest') {
      const found = findComponent(path, name);
      if (found !== '') return found;
    }
  }
  return '';
}
