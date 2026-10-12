// test-subject: DefaultFile — H5m-3 rev 3: subject by ASSERTIONS
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { DefaultFile } from '../src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { NodeJSFolder } from '../../../DefaultFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';
import { Source } from '../../../latest/test/Source.js';
import { Scratch } from '../../../latest/test/Scratch.js';

/**
 * spec/component-model.md (spec 12) AC1, increment 1 — oopTester gate at 51eb30b. File units do I/O through METHODS on
 * their DERIVED path (rules 1-2); NodeJSFile/NodeJSFolder over fs/promises, by dynamic import. Every behavioural arm runs
 * on the production classes AND on the GENERATED JS (the prod surface). Named seeds: a sync fallback, a stored path
 * string, a swallowed error — each RED at its arm (out-of-band producer seeds on an isolated clone).
 */
type Unit = { path: string; name: string };
type FileUnit = Unit & { read(): Promise<string>; write(t: string): Promise<unknown>; writeAtomic(t: string): Promise<unknown>; exists(): Promise<boolean>; remove(): Promise<unknown> };
type FolderUnit = Unit & {
  exists(): Promise<boolean>;
  remove(): Promise<unknown>;
  create(): Promise<unknown>;
  list(): Promise<Unit[]>;
  file(name: string): FileUnit;
  folder(name: string): FolderUnit;
};
type FolderKind = new () => { init(json: object): FolderUnit };

class Code {
  constructor() {}
  init(): this {
    return this;
  }
  /** Comments removed, strings KEPT — an import specifier is a string. */
  commentless(text: string): string {
    return text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1 ');
  }
  /** Comments AND string/template literals removed — code only. */
  of(text: string): string {
    return this.commentless(text)
      .replace(/`(?:\\[\s\S]|[^`\\])*`/g, '``')
      .replace(/'(?:\\.|[^'\\\n])*'/g, "''")
      .replace(/"(?:\\.|[^"\\\n])*"/g, '""');
  }
}

class Surface {
  constructor() {}
  init(): this {
    return this;
  }
  private walk(root: string): string[] {
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (new M1Catalog().isScratch(`${root}/${e.name}`) ? [] : this.walk(`${root}/${e.name}`)) : [`${root}/${e.name}`]));
  }
  /** The ONE generated JS file of `name` under a `/src/js/` folder. */
  generated(name: string): string {
    const hits = this.walk('EAMD.ucp/Components').filter((f) => f.includes('/src/js/') && f.endsWith(`/${name}.js`)); // spec 12 rule 6 (a): generated JS lives in its component (<Owner>/latest/src/js)
    if (hits.length !== 1) throw new Error(`generated ${name}.js: expected exactly one under /src/js/, found ${hits.length}`);
    return hits[0] ?? '';
  }
  async kind(name: string): Promise<FolderKind> {
    const url = pathToFileURL(`${process.cwd()}/${this.generated(name)}`).href;
    return ((await import(/* @vite-ignore */ url)) as Record<string, FolderKind>)[name] as FolderKind;
  }
}

const CODE = new Code().init();
const SURFACE = new Surface().init();
const SYNC_CALL = /\b\w+Sync\s*\(/;
const NON_PROMISES_FS = /(from\s*|import\s*\(\s*)['"]node:fs['"]|\brequire\s*\(/;
const STATIC_NODE_IMPORT = /^\s*import\b[^(\n]*?['"]node:[^'"]+['"]/m;

/** A fresh, empty temp root; `use` receives it and the root folder unit named by it. */
async function onTempRoot(Folder: FolderKind, use: (dir: string, root: FolderUnit) => Promise<void>): Promise<void> {
  const dir = new Scratch().at(import.meta.url).fixture('ac1');
  try {
    await use(dir, new Folder().init({ name: dir }));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

async function roundTrip(Folder: FolderKind): Promise<void> {
  await onTempRoot(Folder, async (dir, root) => {
    const tree = root.folder('tree');
    expect(await tree.exists()).toBe(false);
    await tree.create();
    expect(await tree.exists()).toBe(true);
    const a = tree.file('a.txt');
    expect(a.path).toBe(`${dir}/tree/a.txt`); // the DERIVED path: the breadcrumb of names
    expect(await a.exists()).toBe(false);
    await a.write('hello');
    expect(await a.read()).toBe('hello');
    expect(readFileSync(`${dir}/tree/a.txt`, 'utf8')).toBe('hello'); // on the real disk, not in memory
    expect(await a.exists()).toBe(true);
    await a.writeAtomic('atomic');
    expect(await a.read()).toBe('atomic');
    expect(readdirSync(`${dir}/tree`).filter((n) => n.endsWith('.tmp'))).toEqual([]);
    const sub = tree.folder('sub');
    await sub.create();
    await sub.file('b.txt').write('B');
    const listed = await tree.list();
    expect(listed.map((u) => [u.name, u.constructor.name])).toEqual([
      ['a.txt', 'NodeJSFile'],
      ['sub', 'NodeJSFolder'],
    ]);
    expect(listed[0]).toBe(a); // list() answers the HELD units, it does not mint duplicates
    await a.remove();
    expect(await a.exists()).toBe(false);
    expect(existsSync(`${dir}/tree/a.txt`)).toBe(false);
    await tree.remove();
    expect(await tree.exists()).toBe(false);
    expect(existsSync(`${dir}/tree`)).toBe(false);
  });
}

async function storedPath(Folder: FolderKind): Promise<void> {
  const one = new Scratch().at(import.meta.url).fixture('ac1-one');
  const two = new Scratch().at(import.meta.url).fixture('ac1-two');
  try {
    const root = new Folder().init({ name: one });
    const f = root.file('x.txt');
    await f.write('first');
    expect(await f.read()).toBe('first');
    (Reflect.get(root, 'model') as { name: string }).name = two; // the unit MOVES: its derived path changes
    expect(f.path).toBe(`${two}/x.txt`);
    await f.write('second');
    expect(readFileSync(`${two}/x.txt`, 'utf8')).toBe('second'); // the I/O follows the derived path …
    expect(readFileSync(`${one}/x.txt`, 'utf8')).toBe('first'); // … never a path string remembered from before
    expect(await f.read()).toBe('second');
    expect(JSON.stringify(Reflect.get(f, 'model'))).not.toContain(one);
    expect(Object.values(f as object).filter((v) => typeof v === 'string' && v.includes('/'))).toEqual([]);
  } finally {
    rmSync(one, { recursive: true, force: true });
    rmSync(two, { recursive: true, force: true });
  }
}

async function errorsSurface(Folder: FolderKind): Promise<void> {
  await onTempRoot(Folder, async (dir, root) => {
    await expect(root.file('missing.txt').read()).rejects.toMatchObject({ code: 'ENOENT' });
    await expect(root.file('missing.txt').remove()).rejects.toMatchObject({ code: 'ENOENT' });
    await expect(root.folder('nope').list()).rejects.toMatchObject({ code: 'ENOENT' });
    await expect(root.folder('nope').file('a.txt').write('x')).rejects.toMatchObject({ code: 'ENOENT' });
    await root.file('plain').write('p');
    const underAFile = new Folder().init({ name: `${dir}/plain` });
    await expect(underAFile.file('inner').exists()).rejects.toMatchObject({ code: 'ENOTDIR' }); // exists() tolerates ENOENT ONLY
    mkdirSync(`${dir}/adir`);
    await expect(root.file('adir').writeAtomic('x')).rejects.toThrow(); // rename onto a directory fails …
    expect(readdirSync(dir).filter((n) => n.endsWith('.tmp'))).toEqual([]); // … and the temp file is cleaned, the error rethrown
  });
}

/** The ONE ruled sync member (oopPO ruling 2026-10-12, P2b′): NodeJSFolder.existsSync — a reader's SYNCHRONOUS existence check. NAMED and COUNTED: cut from the scan EXACTLY once, so any OTHER sync call still REDs. */
class RuledSync {
  private static readonly member = /\n {2}(override )?existsSync\(\)(: boolean)? \{\n[\s\S]*?\n {2}\}\n/g;
  constructor() {}
  without(text: string, file: string): string {
    const hits = text.match(RuledSync.member) ?? [];
    if (hits.length !== 1) throw new Error(`RuledSync: ${file} must hold EXACTLY ONE ruled existsSync — found ${hits.length}`);
    return text.replace(RuledSync.member, '\n');
  }
}

describe('spec 12 AC1 · 51eb30b · NodeJS file units do I/O through methods on their DERIVED path (oopTester)', () => {
  it('round trip on a temp root: create / write / read / exists / writeAtomic / list / remove — production classes', async () => {
    await roundTrip(NodeJSFolder as unknown as FolderKind);
  });

  it('a STORED path string is never used: after the unit moves, I/O follows its derived path — production classes', async () => {
    await storedPath(NodeJSFolder as unknown as FolderKind);
  });

  it('no error is SWALLOWED: missing read/remove/list/write reject ENOENT, exists() rethrows ENOTDIR, a failed writeAtomic rejects and cleans its temp — production classes', async () => {
    await errorsSurface(NodeJSFolder as unknown as FolderKind);
  });

  it('the CONTRACT classes refuse every operation with a named error (DefaultFile / DefaultFolder hold no I/O)', async () => {
    const file = new DefaultFile().init({ name: 'x.txt' });
    for (const op of [() => file.read(), () => file.write('x'), () => file.exists(), () => file.remove()]) await expect(op()).rejects.toThrow(/^DefaultFile\.\w+\(\): the file-unit contract has no I\/O here/);
    const folder = new DefaultFolder().init({ name: 'd' });
    for (const op of [() => folder.exists(), () => folder.remove(), () => folder.create(), () => folder.list()]) await expect(op()).rejects.toThrow(/^DefaultFolder\.\w+\(\): the folder-unit contract has no I\/O here/);
  });
});

describe('spec 12 AC1 · 51eb30b · the GENERATED JS executes the same (oopTester)', () => {
  it('generated NodeJSFolder/NodeJSFile: round trip, derived path, no swallowed error', async () => {
    const Folder = await SURFACE.kind('NodeJSFolder');
    await roundTrip(Folder);
    await storedPath(Folder);
    await errorsSurface(Folder);
  });
});

describe('spec 12 AC1 · 51eb30b · no SYNC fallback, browser purity (oopTester)', () => {
  const nodeUnits = ['NodeJSFile', 'NodeJSFolder'];
  const contract = ['DefaultFile', 'DefaultFolder'];
  const sources = (name: string): string[] => [new Source().init().of(name), SURFACE.generated(name)];

  it('the NodeJS units (src + generated JS) make NO sync fs call and import only node:fs/promises — dynamically, never statically', () => {
    for (const name of nodeUnits)
      for (const f of sources(name)) {
        const raw = readFileSync(f, 'utf8');
        const text = name === 'NodeJSFolder' ? new RuledSync().without(raw, f) : raw;
        expect(SYNC_CALL.exec(CODE.of(text))?.[0] ?? null, f).toBeNull();
        expect(NON_PROMISES_FS.exec(CODE.commentless(text))?.[0] ?? null, f).toBeNull();
        expect(STATIC_NODE_IMPORT.exec(CODE.commentless(text))?.[0] ?? null, f).toBeNull();
        expect(CODE.commentless(text), f).toMatch(/import\(\s*['"]node:fs\/promises['"]\s*\)/);
      }
  });

  it('browser purity: the CONTRACT classes (src + generated JS) name no node: module at all', () => {
    for (const name of contract) for (const f of sources(name)) expect(CODE.commentless(readFileSync(f, 'utf8')), f).not.toMatch(/['"]node:/);
  });

  it('is failable: each scan goes RED on its seeded shape — a sync call, a non-promises fs import, a static node: import — and NOT on a comment', () => {
    expect(SYNC_CALL.test(CODE.of("const fs = await import('node:fs');\nreturn fs.readFileSync(this.path, 'utf8');"))).toBe(true);
    expect(NON_PROMISES_FS.test(CODE.commentless("const fs = await import('node:fs');"))).toBe(true);
    expect(NON_PROMISES_FS.test(CODE.commentless("import { readFile } from 'node:fs';"))).toBe(true);
    expect(STATIC_NODE_IMPORT.test(CODE.commentless("import { readFile } from 'node:fs/promises';"))).toBe(true);
    expect(NON_PROMISES_FS.test(CODE.commentless("const fs = await import('node:fs/promises');"))).toBe(false);
    expect(SYNC_CALL.test(CODE.of('// never readFileSync here\n/* nor writeFileSync( */ const x = 1;'))).toBe(false);
  });
});
