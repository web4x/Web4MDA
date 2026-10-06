// test-support: the vitest solo GROUPING of contention-sensitive tests (H5m-3: declared, <=2 src assertions)
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { Scratch } from './Scratch.js';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../../../../../../../vitest.config.js';

/**
 * The timeout class (oopTester timeout-class-c41c2a8): CPU oversubscription inflated the whole-catalog walks ×1.5–2.6.
 * Fix = the contention-sensitive files run in their OWN group, first, one file at a time — never in the pool.
 * This guards the GROUPING (the measured remedy), independently of how the config derives it.
 */
type Project = { test: { name: string; include?: string[]; exclude?: string[]; fileParallelism?: boolean; sequence?: { groupOrder?: number } } };

describe('SoloGroup — the contention-sensitive tests never share the CPU with the pool', () => {
  const projects = ((config as { test?: { projects?: Project[]; include?: string[] } }).test?.projects ?? []) as Project[];
  const solo = projects.find((p) => p.test.name === 'solo')?.test;
  const pool = projects.find((p) => p.test.name === 'pool')?.test;
  // an INDEPENDENT derivation of the marked files (a grep of the tree, not the config's class)
  const root = 'EAMD.ucp/Components';
  const marked = new Scratch()
    .list(root) // H3: never descends into a scratch folder
    .map((f) => `${root}/${f}`)
    .filter((f) => f.endsWith('.test.ts') && readFileSync(f, 'utf8').split('\n').some((l) => l.startsWith('// vitest-solo: ')))
    .sort();

  it('the solo group is EXACTLY the marked files, and holds the measured hot ones (AC6 pair, catalog TS render)', () => {
    expect(marked.length).toBeGreaterThan(0);
    expect(solo?.include).toEqual(marked);
    expect(marked.some((f) => f.endsWith('/M1Layout/latest/test/M1Layout.test.ts'))).toBe(true);
    expect(marked.some((f) => f.endsWith('/M1Catalog/latest/test/M1Catalog.test.ts'))).toBe(true);
  });

  it('solo runs FIRST and one file at a time; the pool runs AFTER it and excludes every solo file', () => {
    expect(solo?.fileParallelism).toBe(false);
    expect(solo?.sequence?.groupOrder).toBeLessThan(pool?.sequence?.groupOrder ?? -1);
    const scratch = `**/latest/${new M1Catalog().scratchFolder}/**`; // H3: the ONE exclusion, in BOTH projects
    expect(pool?.exclude).toEqual([...marked, scratch]);
    expect(solo?.exclude).toEqual([scratch]);
    expect((config as { test?: { include?: string[] } }).test?.include).toBeUndefined(); // a root include would be MERGED into both projects
  });

  it('nothing is skipped or re-budgeted by the grouping: the derived 8500 ms default stands (oopPO 2026-10-06)', () => {
    expect((config as { test?: { testTimeout?: number } }).test?.testTimeout).toBe(8500);
  });
});
