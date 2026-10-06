// test-support: the H4 (b) scratch-rule gate over every source file (H5m-3: declared, <=2 src assertions)
import { readdirSync, readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/**
 * Plan 2026-10-06 H4 (b), oopTester: no source file of this repository asks node for the OS temp dir — neither the
 * named-import call nor the `os.` member nor a named import of it — except, by PATH (positional, never a phrase):
 *   - the OWNER, `latest/test/Scratch.ts` — the one scratch class;
 *   - the OBSERVER, `latest/test/BootstrapScratch.test.ts` (oopPO ruling, 2026-10-06): it reads the value to OBSERVE H2
 *     (what tsx and Vite see); routing it through Scratch would make the oracle circular. Its exemption is PROVEN, not
 *     declared (ReadOnlyUse): every use is a CALL inside an `expect(` with no write call between them, never assigned,
 *     never passed on — a use that could reach a write is a FOUND hit like any other.
 * Scope, written before the first scan: every .ts .mts .cts .mjs .js .cjs under the repo root, skipping node_modules, .git,
 * dist and every scratch folder (M1Catalog.isScratch), symlinks never followed, untracked files included.
 * The patterns are ASSEMBLED from parts so this file never matches itself (gate its own documentation).
 */
class TempDirScan {
  private readonly call = ['tmp', 'dir'].join('');
  // the function takes NO argument: a call is `name()` (whitespace allowed inside), so prose like "the OS t…dir (npm …)"
  // never matches (measured false positive, vitest.config.ts:32, first scan); plus the `os.` member and a NAMED IMPORT of
  // it from node:os/os (an aliased import would otherwise call it under another name)
  private readonly pattern = new RegExp(`\\b${this.call}\\s*\\(\\s*\\)|\\bos\\s*\\.\\s*${this.call}\\b|\\{[^}]*\\b${this.call}\\b[^}]*\\}\\s*from\\s*['"](node:)?os['"]`);
  private owner = '';
  private observer = '';
  constructor() {}

  init(owner: string, observer: string): this {
    this.owner = owner;
    this.observer = observer;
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

  /**
   * The lines that ask for the OS temp dir (`path:line: text`): the OWNER's, the OBSERVER's — only while the observer is
   * PROVEN read-only (else every observer hit is FOUND) — and the rest, FOUND.
   */
  hits(sources: ReadonlyArray<{ path: string; text: string }>): { owner: string[]; observer: string[]; found: string[]; misuse: string[] } {
    const of = (s: { path: string; text: string }): string[] => s.text.split('\n').flatMap((l, n) => (this.pattern.test(l) ? [`${s.path}:${n + 1}: ${l.trim().slice(0, 120)}`] : []));
    const owner: string[] = [];
    const observer: string[] = [];
    const found: string[] = [];
    let misuse: string[] = [];
    for (const s of sources) {
      const lines = of(s);
      if (s.path === this.owner) owner.push(...lines);
      else if (s.path === this.observer) {
        misuse = new ReadOnlyUse().init(s.text).misuse;
        (misuse.length === 0 ? observer : found).push(...lines);
      } else found.push(...lines);
    }
    return { owner, observer, found, misuse };
  }
}

/**
 * ReadOnlyUse — proves, from the text, that a file only READS the OS temp dir: the names the function is reachable by
 * (its named import, aliased or not, and `os.`), and for EVERY occurrence of one of them: it is called, the call lies
 * inside an `expect(`, and no WRITE call (fs write/create/remove surface) encloses it on the way out to that `expect(`.
 * Anything else — assigned, passed as a value, written into, outside an assertion — is a MISUSE, named by line.
 */
class ReadOnlyUse {
  private readonly call = ['tmp', 'dir'].join('');
  private readonly writes = new Set(['writeFileSync', 'writeFile', 'appendFileSync', 'appendFile', 'mkdirSync', 'mkdir', 'mkdtempSync', 'mkdtemp', 'cpSync', 'cp', 'copyFileSync', 'copyFile', 'renameSync', 'rename', 'rmSync', 'rm', 'unlinkSync', 'unlink', 'symlinkSync', 'symlink', 'openSync', 'open', 'createWriteStream', 'truncateSync', 'truncate']);
  private text = '';
  constructor() {}

  init(text: string): this {
    this.text = text;
    return this;
  }

  /** The local names of the function: every `{ <fn> as X }` / `{ <fn> }` imported from os, plus the `os.` member. */
  get names(): string[] {
    const out: string[] = [];
    for (const m of this.text.matchAll(new RegExp(`\\{([^}]*)\\}\\s*from\\s*['"](?:node:)?os['"]`, 'g'))) {
      for (const spec of (m[1] ?? '').split(',')) {
        const parts = spec.trim().split(/\s+as\s+/);
        if (parts[0] === this.call) out.push(parts[1] ?? parts[0]);
      }
    }
    return [...out, `os.${this.call}`];
  }

  /** Every occurrence that is NOT a call inside an `expect(` free of write calls: `line N: why`. */
  get misuse(): string[] {
    const out: string[] = [];
    const importLines = new Set(this.text.split('\n').flatMap((l, n) => (/^\s*import\b/.test(l) ? [n] : [])));
    for (const name of this.names) {
      const re = new RegExp(`(?<![\\w$.])${name.replace(/\./g, '\\s*\\.\\s*')}(?![\\w$])`, 'g');
      for (const m of this.text.matchAll(re)) {
        const at = m.index ?? 0;
        const line = this.text.slice(0, at).split('\n').length - 1;
        if (importLines.has(line)) continue;
        const after = this.text.slice(at + m[0].length);
        if (!/^\s*\(\s*\)/.test(after)) out.push(`line ${line + 1}: '${name}' is not called — passed or stored as a value`);
        else if (/=\s*$/.test(this.text.slice(0, at)) && !/[=!<>]=\s*$/.test(this.text.slice(0, at))) out.push(`line ${line + 1}: '${name}()' is ASSIGNED — the value can flow anywhere`);
        else out.push(...this.enclosing(at, line + 1, name));
      }
    }
    return out;
  }

  /** Walks outward from `at` through the unmatched `(` callees: [] when an `expect(` is reached with no write call before it. */
  private enclosing(at: number, line: number, name: string): string[] {
    let depth = 0;
    for (let i = at - 1; i >= 0; i -= 1) {
      const ch = this.text[i];
      if (ch === ')') depth += 1;
      else if (ch === '(') {
        if (depth > 0) depth -= 1;
        else {
          const callee = /([A-Za-z_$][\w$]*)\s*$/.exec(this.text.slice(0, i))?.[1] ?? '';
          if (this.writes.has(callee)) return [`line ${line}: '${name}()' flows into the WRITE '${callee}('`];
          if (callee === 'expect') return [];
        }
      }
    }
    return [`line ${line}: '${name}()' is outside any expect( — not an assertion`];
  }
}

describe('H4 (b) — the OS temp dir is asked for ONLY by the scratch class, and READ-ONLY by the H2 observer (plan 2026-10-06)', () => {
  const owner = relative(process.cwd(), fileURLToPath(new URL('./Scratch.ts', import.meta.url)));
  const observer = relative(process.cwd(), fileURLToPath(new URL('./BootstrapScratch.test.ts', import.meta.url)));
  const call = ['tmp', 'dir'].join('');

  it('0 FOUND hits; owner + ONE observer exempt, the observer PROVEN read-only — over a scan that provably SAW the tree', () => {
    const scan = new TempDirScan().init(owner, observer);
    const files = scan.files();
    const r = scan.hits(files.map((path) => ({ path, text: readFileSync(path, 'utf8') })));
    expect(r.misuse).toEqual([]);
    expect(r.found).toEqual([]);
    expect(files.length).toBeGreaterThan(200); // not a hollow green: the walk reached the tree
    expect(files).toContain('vitest.config.ts');
    expect(files).toEqual(expect.arrayContaining([owner, observer]));
    expect(r.owner.length).toBeGreaterThan(0); // the pattern matches REAL text: the owner's own mention is seen
    expect(r.observer.length).toBeGreaterThan(0); // the observer's import is seen …
    expect(new ReadOnlyUse().init(readFileSync(observer, 'utf8')).names.length).toBeGreaterThan(1); // … and its alias resolved
    const exemptFiles = [owner, observer].filter((f) => r.owner.some((h) => h.startsWith(`${f}:`)) || r.observer.some((h) => h.startsWith(`${f}:`)));
    console.log(`H4 (b): CHECKED ${files.length} / TOTAL ${files.length} files; owner hits ${r.owner.length}; observer exempt files ${exemptFiles.length - 1} (read-only uses proven); FOUND ${r.found.length}`);
  });

  it('the observer\'s every use is a call inside expect( — counted, so a use cannot vanish unseen', () => {
    const text = readFileSync(observer, 'utf8');
    const names = new ReadOnlyUse().init(text).names.filter((n) => !n.startsWith('os.'));
    const calls = names.flatMap((n) => [...text.matchAll(new RegExp(`(?<![\\w$.])${n}\\s*\\(\\s*\\)`, 'g'))]);
    expect(calls.length).toBeGreaterThan(0);
    expect(new ReadOnlyUse().init(text).misuse).toEqual([]);
  });

  it('failable: each seeded form is FOUND outside the exempt paths, OWNER-exempt at the owner; prose never matches', () => {
    const scan = new TempDirScan().init(owner, observer);
    const seeded = [
      { path: 'EAMD.ucp/Seed/latest/test/A.test.ts', text: `import { ${call} } from 'node:os';\nconst d = ${call}();` },
      { path: 'EAMD.ucp/Seed/latest/src/ts/EAM/layer2/B.ts', text: `const d = os.${call}();` },
      { path: 'scripts/c.mjs', text: `const d = require('node:os').${call} ( ); const e = os . ${call};` },
      { path: 'EAMD.ucp/Seed/latest/test/E.test.ts', text: `import { ${call} as t } from 'os';\nconst d = t();` },
      { path: owner, text: `const d = os.${call}();` },
      { path: 'EAMD.ucp/Seed/latest/src/ts/EAM/layer2/D.ts', text: '// scratch lives in the repo, never in the OS temp dir' },
      { path: 'EAMD.ucp/Seed/latest/src/ts/EAM/layer2/F.ts', text: `// every child uses the OS ${call} (npm test sets it)` },
    ];
    const r = scan.hits(seeded);
    expect([...new Set(r.found.map((h) => h.split(':')[0]))]).toEqual(['EAMD.ucp/Seed/latest/test/A.test.ts', 'EAMD.ucp/Seed/latest/src/ts/EAM/layer2/B.ts', 'scripts/c.mjs', 'EAMD.ucp/Seed/latest/test/E.test.ts']);
    expect(r.found.filter((h) => h.startsWith('EAMD.ucp/Seed/latest/test/A.test.ts:'))).toHaveLength(2); // the import AND the call
    expect(r.owner).toHaveLength(1);
  });

  it('failable (oopPO ruling): the OBSERVER loses its exemption the moment a use can reach a WRITE — each seed RED, named', () => {
    const scan = new TempDirScan().init(owner, observer);
    const head = `import { ${call} as osTemp } from 'node:os';\nimport { writeFileSync } from 'node:fs';\n`;
    const ok = `expect(osTemp()).toMatch(/run-/);\nexpect(\`\${osTemp()}/tsx-0/1.pipe\`.length, 'fits (108 bytes)').toBeLessThan(108);\n`;
    const seeds: Array<[string, string, RegExp]> = [
      ['a write INTO the dir', `writeFileSync(\`\${osTemp()}/x\`, 'y');\n`, /flows into the WRITE 'writeFileSync\('|outside any expect/],
      ['a write wrapped in an expect', `expect(writeFileSync(\`\${osTemp()}/x\`, 'y')).toBeUndefined();\n`, /flows into the WRITE 'writeFileSync\('/],
      ['the value STORED', `const d = osTemp();\nexpect(d).toBeTruthy();\n`, /is ASSIGNED/],
      ['the function PASSED', `const f = [osTemp];\n`, /is not called/],
    ];
    expect(scan.hits([{ path: observer, text: head + ok }]).found).toEqual([]); // the real shape: exempt
    for (const [why, seed, named] of seeds) {
      const r = scan.hits([{ path: observer, text: head + ok + seed }]);
      expect(r.misuse.join('\n'), why).toMatch(named);
      expect(r.found.length, why).toBeGreaterThan(0); // the exemption is gone: its hits are FOUND
      expect(r.observer, why).toEqual([]);
    }
  });

  it('failable: a scratch folder is never scanned, a sibling file is (the skip is the ONE exclusion, not a wider one)', () => {
    const scan = new TempDirScan().init(owner, observer);
    const files = scan.files();
    expect(files.filter((f) => f.includes('/latest/test/gen/'))).toEqual([]);
    expect(files.filter((f) => f.includes('/latest/test/gates/')).length).toBeGreaterThan(0);
  });
});
