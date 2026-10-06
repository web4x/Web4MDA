import { readdirSync, readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/**
 * Plan 2026-10-06 H4 (b), oopTester: no source file of this repository asks node for the OS temp dir — neither the
 * named-import call nor the `os.` member — except the ONE scratch class, `latest/test/Scratch.ts`, exempt by PATH
 * (positional, never a self-describing phrase). Scope, written before the first scan: every .ts .mts .cts .mjs .js .cjs
 * file under the repo root, skipping node_modules, .git, dist and every scratch folder (M1Catalog.isScratch), symlinks
 * never followed — untracked files included (a new file is gated before it is committed).
 * The pattern is ASSEMBLED from parts so this file never matches itself (gate its own documentation).
 */
class TempDirScan {
  private readonly call = ['tmp', 'dir'].join('');
  // the function takes NO argument: a call is `name()` (whitespace allowed inside), so prose like "the OS t…dir (npm …)"
  // never matches (measured false positive, vitest.config.ts:32, first scan); plus the `os.` member and a NAMED IMPORT of
  // it from node:os/os (an aliased import would otherwise call it under another name)
  private readonly pattern = new RegExp(`\\b${this.call}\\s*\\(\\s*\\)|\\bos\\s*\\.\\s*${this.call}\\b|\\{[^}]*\\b${this.call}\\b[^}]*\\}\\s*from\\s*['"](node:)?os['"]`);
  private exempt = '';
  constructor() {}

  init(exempt: string): this {
    this.exempt = exempt;
    return this;
  }

  /** Every in-scope source file below `root`, repo-relative. */
  files(root: string = '.', dir: string = ''): string[] {
    const catalog = new M1Catalog();
    return readdirSync(dir === '' ? root : `${root}/${dir}`, { withFileTypes: true }).flatMap((e) => {
      const path = dir === '' ? e.name : `${dir}/${e.name}`;
      if (e.isDirectory()) return ['node_modules', '.git', 'dist'].includes(e.name) || catalog.isScratch(`${root}/${path}`) ? [] : this.files(root, path);
      return e.isFile() && /\.(ts|mts|cts|mjs|js|cjs)$/.test(e.name) ? [path] : [];
    });
  }

  /** The lines that ask for the OS temp dir: `path:line: text`, split into the exempt position and the rest. */
  hits(sources: ReadonlyArray<{ path: string; text: string }>): { exempt: string[]; found: string[] } {
    const all = sources.flatMap((s) => s.text.split('\n').flatMap((l, n) => (this.pattern.test(l) ? [`${s.path}:${n + 1}: ${l.trim().slice(0, 120)}`] : [])));
    return { exempt: all.filter((h) => h.startsWith(`${this.exempt}:`)), found: all.filter((h) => !h.startsWith(`${this.exempt}:`)) };
  }
}

describe('H4 (b) — the OS temp dir is asked for ONLY by the scratch class (plan 2026-10-06)', () => {
  const exempt = relative(process.cwd(), fileURLToPath(new URL('./Scratch.ts', import.meta.url)));
  const call = ['tmp', 'dir'].join('');

  it('0 hits outside latest/test/Scratch.ts — over a scan that provably SAW the tree and the exempt hit', () => {
    const scan = new TempDirScan().init(exempt);
    const files = scan.files();
    const r = scan.hits(files.map((path) => ({ path, text: readFileSync(path, 'utf8') })));
    expect(r.found).toEqual([]);
    expect(files.length).toBeGreaterThan(200); // not a hollow green: the walk reached the tree
    expect(files).toContain('vitest.config.ts');
    expect(files).toContain(exempt);
    expect(r.exempt.length).toBeGreaterThan(0); // the pattern matches REAL text: the exempt class's own mention is seen
  });

  it('failable: each seeded form is FOUND outside the exempt path, EXEMPT at it; prose never matches', () => {
    const scan = new TempDirScan().init(exempt);
    const seeded = [
      { path: 'EAMD.ucp/Seed/latest/test/A.test.ts', text: `import { ${call} } from 'node:os';\nconst d = ${call}();` },
      { path: 'EAMD.ucp/Seed/latest/src/ts/EAM/layer2/B.ts', text: `const d = os.${call}();` },
      { path: 'scripts/c.mjs', text: `const d = require('node:os').${call} ( ); const e = os . ${call};` },
      { path: 'EAMD.ucp/Seed/latest/test/E.test.ts', text: `import { ${call} as t } from 'os';\nconst d = t();` },
      { path: exempt, text: `const d = os.${call}();` },
      { path: 'EAMD.ucp/Seed/latest/src/ts/EAM/layer2/D.ts', text: '// scratch lives in the repo, never in the OS temp dir' },
      { path: 'EAMD.ucp/Seed/latest/src/ts/EAM/layer2/F.ts', text: `// every child uses the OS ${call} (npm test sets it)` },
    ];
    const r = scan.hits(seeded);
    expect([...new Set(r.found.map((h) => h.split(':')[0]))]).toEqual(['EAMD.ucp/Seed/latest/test/A.test.ts', 'EAMD.ucp/Seed/latest/src/ts/EAM/layer2/B.ts', 'scripts/c.mjs', 'EAMD.ucp/Seed/latest/test/E.test.ts']);
    expect(r.found.filter((h) => h.startsWith('EAMD.ucp/Seed/latest/test/A.test.ts:'))).toHaveLength(2); // the import AND the call
    expect(r.exempt).toHaveLength(1);
  });

  it('failable: a scratch folder is never scanned, a sibling file is (the skip is the ONE exclusion, not a wider one)', () => {
    const scan = new TempDirScan().init(exempt);
    const files = scan.files();
    expect(files.filter((f) => f.includes('/latest/test/gen/'))).toEqual([]);
    expect(files.filter((f) => f.includes('/latest/test/gates/')).length).toBeGreaterThan(0);
  });
});
