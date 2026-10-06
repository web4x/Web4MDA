// test-subject: M1Catalog — H5m-3 rev 3: subject by ASSERTIONS
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NodeShell } from '../../../../../latest/src/ts/EAM/layer2/NodeShell.js';
import { Source } from '../../../../../latest/test/Source.js';
import { M1Catalog } from '../src/ts/EAM/layer2/M1Catalog.js';

/** What the pipeline GENERATES (spec 12 rule 6 a) — output, never scanned as a hand-written source. */
const GENERATOR = new M1Catalog().init();

/**
 * spec/component-model.md (spec 12) AC2, increment 2 — oopTester gate at 57927eb: every file I/O routes through the file
 * units; NO `node:fs` import outside NodeJSFile / NodeJSFolder (stage-0 `scripts/` exempt), on `src/` AND on the generated
 * surface. The scan reads IMPORTS, not text: a string literal counts only when it IS the specifier of `import(` / `from` /
 * `import '…'` / `require(` — so M1Catalog's modelled body strings (data) are not imports, and a comment is not code.
 * FINDING recorded on 57927eb (OoshUnit's header comment said LOAD/SAVE reach node:fs by a dynamic import) — FIXED at
 * 9b8632e; its test is live (RED on 57927eb, GREEN since).
 */
class Imports {
  constructor() {}
  init(): this {
    return this;
  }
  /** Comments removed (a `//` inside `://` or a string is kept). */
  private commentless(text: string): string {
    return text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1 ');
  }
  /** The module specifiers this CODE imports or requires. */
  of(text: string): string[] {
    const literals: string[] = [];
    const code = this.commentless(text).replace(/`(?:\\[\s\S]|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, (lit) => {
      literals.push(lit.slice(1, -1));
      return ` S${literals.length - 1} `;
    });
    return [...code.matchAll(/\b(?:from|import)\s*\(?\s*S(\d+)\b|\brequire\s*\(\s*S(\d+)\b/g)].map((m) => literals[Number(m[1] ?? m[2])] ?? '');
  }
  fs(text: string): boolean {
    return this.of(text).some((s) => /^(node:)?fs(\/promises)?$/.test(s));
  }
}

class Walk {
  constructor() {}
  init(): this {
    return this;
  }
  files(root: string): string[] {
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (new M1Catalog().isScratch(`${root}/${e.name}`) ? [] : this.files(`${root}/${e.name}`)) : [`${root}/${e.name}`]));
  }
}

const IMPORTS = new Imports().init();
const WALK = new Walk().init();
const NODE_UNITS = ['NodeJSFile', 'NodeJSFolder'];
const LANGUAGES = /\/src\/(ts|js|thinglish\.ts|thinglish\.js)\//;
const unitOf = (f: string): string => (f.split('/').pop() ?? '').replace(/(\.class|\.interface)?\.(ts|js)$/, '');

describe('spec 12 AC2 · 57927eb · NO node:fs import outside NodeJSFile / NodeJSFolder (oopTester)', () => {
  it('src/ (derived walk): the files that import node:fs are EXACTLY the two NodeJS units — and M1Catalog\'s modelled node:fs body strings are data, not imports', () => {
    const files = WALK.files('EAMD.ucp/Components').filter((f) => f.endsWith('.ts') && !f.includes('/latest/test/') && !GENERATOR.isGenerated(f)); // sources only: generated thinglish.ts is output
    expect(files.length).toBeGreaterThan(50);
    expect(files.filter((f) => IMPORTS.fs(readFileSync(f, 'utf8'))).sort()).toEqual([new Source().init().of('NodeJSFile'), new Source().init().of('NodeJSFolder')]);
    const definitions = new Source().init().definitions; // spec 12 rule 4: the catalog's bodies live in the per-class model sources
    expect(definitions.map((f) => readFileSync(f, 'utf8')).join('\n')).toContain("import('node:fs/promises')"); // the modelled bodies ARE there …
    expect(definitions.filter((f) => IMPORTS.fs(readFileSync(f, 'utf8')))).toEqual([]); // … and are not an import
  });

  it('the GENERATED surface (js, thinglish.ts, thinglish.js — derived walk; ts is the components\' own src, scanned above, never mirrored): node:fs is imported only by NodeJSFile / NodeJSFolder, in EVERY language', () => {
    const files = WALK.files('EAMD.ucp/Components').filter((f) => GENERATOR.isGenerated(f) && LANGUAGES.test(f) && /\.(ts|js)$/.test(f)); // spec 12 rule 6 (a): the generated languages live in their components
    expect(files.length).toBeGreaterThan(100);
    const hits = files.filter((f) => IMPORTS.fs(readFileSync(f, 'utf8')));
    expect([...new Set(hits.map(unitOf))].sort()).toEqual(NODE_UNITS);
    expect(hits.map((f) => LANGUAGES.exec(f)?.[1] ?? '').sort()).toEqual(['js', 'js', 'thinglish.js', 'thinglish.js', 'thinglish.ts', 'thinglish.ts']);
    expect(existsSync('gen'), 'no TypeScript mirror anywhere outside the components: gen/ is retired (spec 12 AC6, inc 6 C4)').toBe(false);
  });

  it('the declared semantic edge — exists() tolerates ENOENT only — keeps the real caller working: NodeShell.exists answers false for a missing path, true for node_modules', async () => {
    const shell = new NodeShell().init();
    expect(await shell.exists('no-such-file-oopTester-ac2')).toBe(false);
    expect(await shell.installed()).toBe(true);
  });

  it('is failable: the import reader flags every import SHAPE of fs and nothing that is only TEXT', () => {
    expect(IMPORTS.fs("import { readFile } from 'node:fs';")).toBe(true);
    expect(IMPORTS.fs("export { readFile } from 'fs';")).toBe(true);
    expect(IMPORTS.fs("import 'node:fs/promises';")).toBe(true);
    expect(IMPORTS.fs("const fs = await import('node:fs/promises');")).toBe(true);
    expect(IMPORTS.fs('const fs = await import(`node:fs`);')).toBe(true);
    expect(IMPORTS.fs("const fs = require('fs');")).toBe(true);
    expect(IMPORTS.fs("body: ['const fs = await import(\\'node:fs/promises\\');'],")).toBe(false); // a modelled body string
    expect(IMPORTS.fs("// const fs = await import('node:fs');\n/* import('node:fs') */")).toBe(false); // a comment
    expect(IMPORTS.fs("const url = 'http://x//y'; const p = await import('node:path');")).toBe(false); // not fs
  });

  it('FINDING spec 12 inc 2 (oopTester, recorded on 57927eb) — FIXED at 9b8632e: OoshUnit.ts no longer says LOAD/SAVE "reach node:fs through a dynamic import"; they go through NodeJSFile (OoshUnit imports no fs)', () => {
    const text = readFileSync(new Source().init().of('OoshUnit'), 'utf8');
    expect(IMPORTS.fs(text)).toBe(false);
    expect(text).not.toMatch(/LOAD\/SAVE reach `node:fs` through a dynamic/);
  });
});
