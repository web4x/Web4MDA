import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { DefaultFile } from '../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { NodeJSFile } from '../src/ts/EAM/layer2/NodeJSFile.js';
import { NodeJSFolder } from '../../../DefaultFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';
import { Source } from '../../../latest/test/Source.js';
import { Scratch } from '../../../latest/test/Scratch.js';

/** What the pipeline GENERATES (spec 12 rule 6 a) — output, never scanned as a hand-written source. */
const GENERATOR = new M1Catalog().init();

/** The code of a source text with strings and comments consumed (per line, left to right) — what a scan may judge. */
class Code {
  constructor() {}
  init(): this {
    return this;
  }
  of(text: string): string {
    return text
      .split('\n')
      .map((l) => l.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\/\/.*$/g, (t) => (t.startsWith('//') ? '' : `${t[0]}${t[0]}`)))
      .join('\n');
  }
}

/** AC1 "no sync fallback": no `…Sync(` call and no STATIC fs import in the code — fs/promises by dynamic import only. */
class SyncFallback {
  constructor() {}
  init(): this {
    return this;
  }
  in(text: string): string[] {
    const code = new Code().init().of(text);
    const out = [...code.matchAll(/\b(\w+Sync)\s*\(/g)].map((m) => `sync call ${m[1] ?? ''}`);
    if (/^import\b[^\n]*\bfrom\s*'(node:)?fs(\/promises)?';/m.test(text)) out.push('static fs import');
    return out;
  }
}

/**
 * AC1 "no stored path": no own string of a unit (or of its model) holds its location — the path is DERIVED, every time.
 * The unit's own NAME is its one segment, not a stored location (a tree ROOT's name is its absolute place — legitimately).
 */
class StoredPath {
  constructor() {}
  init(): this {
    return this;
  }
  in(unit: DefaultFile | DefaultFolder): string[] {
    const model = Reflect.get(unit, 'model') as object;
    return [...Object.entries(unit), ...Object.entries(model)].filter(([, v]) => typeof v === 'string' && v !== '' && v !== unit.name && v.includes('/') && unit.path.endsWith(v)).map(([k]) => `${unit.constructor.name}.${k} stores '${String(Reflect.get(unit, k) ?? Reflect.get(model, k))}'`);
  }
}

/** AC1 "no swallowed error": a failing operation REJECTS — a missing file read/remove, a folder under a FILE (ENOTDIR). */
class Propagates {
  constructor() {}
  init(): this {
    return this;
  }
  async violations(root: NodeJSFolder, file: DefaultFile): Promise<string[]> {
    const out: string[] = [];
    const rejects = async (label: string, run: () => Promise<unknown>): Promise<void> => {
      let rejected = false;
      try {
        await run();
      } catch {
        rejected = true;
      }
      if (!rejected) out.push(`${file.constructor.name}: ${label} did not reject`);
    };
    await rejects('read() of a missing file', () => file.read());
    await rejects('remove() of a missing file', () => file.remove());
    const blocker = root.file('blocker');
    await blocker.write('a file, not a folder');
    const under = root.folder('blocker-dir').file('x'); // a sibling so the name check stays honest …
    await rejects('read() below a missing folder', () => under.read());
    await blocker.remove();
    return out;
  }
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

describe('spec/component-model.md AC1 (inc 1) — DefaultFile/DefaultFolder = the layer-2 contract; NodeJSFile/NodeJSFolder implement it over fs/promises', () => {
  const tmp = new Scratch().at(import.meta.url).fixture('web4mda-nodejs');
  afterAll(() => rmSync(tmp, { recursive: true, force: true }));

  it('ROUND TRIP on a temp root: create/list/file/folder/write/read/exists/writeAtomic/remove — at the DERIVED path, units held in the tree', async () => {
    const root = new NodeJSFolder().init({
      name: `${tmp}/round`,
    });
    expect(await root.exists()).toBe(false);
    await root.create();
    expect(await root.exists()).toBe(true);
    const sub = root.folder('sub');
    expect(sub).toBeInstanceOf(NodeJSFolder);
    expect(root.folder('sub')).toBe(sub); // check-before-create: the held unit, not a second one
    await sub.create();
    const file = sub.file('a.txt');
    expect(file).toBeInstanceOf(NodeJSFile);
    expect(file.path).toBe(`${tmp}/round/sub/a.txt`);
    expect(await file.exists()).toBe(false);
    await file.write('hello');
    expect(await file.read()).toBe('hello');
    expect(readFileSync(`${tmp}/round/sub/a.txt`, 'utf8')).toBe('hello'); // on DISK, at the derived path
    expect(await file.exists()).toBe(true);
    await (file as NodeJSFile).writeAtomic('atomic');
    expect(await file.read()).toBe('atomic');
    expect((await sub.list()).map((u) => u.name)).toEqual(['a.txt']); // no temp file left behind
    expect((await sub.list())[0]).toBe(file); // list() answers the HELD unit
    const fresh = new NodeJSFolder().init({
      name: `${tmp}/round`,
    });
    const listed = await fresh.list(); // a new tree LEARNS what is on disk, as NodeJS units
    expect(listed.map((u) => [u.name, u.constructor.name])).toEqual([['sub', 'NodeJSFolder']]);
    expect(((await (listed[0] as NodeJSFolder).list())[0] as NodeJSFile).path).toBe(`${tmp}/round/sub/a.txt`);
    await file.remove();
    expect(await file.exists()).toBe(false);
    await root.remove();
    expect(await root.exists()).toBe(false);
  });

  it('the CONTRACT refuses I/O loudly (a named rejection, never a silent no-op); file()/folder() are tree operations of the contract', async () => {
    const file = new DefaultFile().init({
      name: 'c.txt',
    });
    await expect(file.read()).rejects.toThrow(/DefaultFile\.read\(\): the file-unit contract has no I\/O here/);
    await expect(file.write('x')).rejects.toThrow(/DefaultFile\.write\(\)/);
    await expect(file.exists()).rejects.toThrow(/DefaultFile\.exists\(\)/);
    await expect(file.remove()).rejects.toThrow(/DefaultFile\.remove\(\)/);
    const folder = new DefaultFolder().init({
      name: 'd',
    });
    for (const op of ['exists', 'remove', 'create', 'list'] as const) await expect(folder[op]()).rejects.toThrow(new RegExp(`DefaultFolder\\.${op}\\(\\): the folder-unit contract has no I/O here`));
    expect(folder.file('x')).toBeInstanceOf(DefaultFile); // the contract's own kind …
    expect(folder.file('x')).not.toBeInstanceOf(NodeJSFile);
    expect(() => folder.folder('x')).toThrow(/'x' is a DefaultFile, not a folder/); // … and a name holds ONE kind
  });

  it('NO SYNC FALLBACK, NO STATIC fs IMPORT in NodeJSFile/NodeJSFolder — fs/promises by dynamic import only (+ seed -> RED)', () => {
    const rule = new SyncFallback().init();
    for (const f of [new Source().init().of('NodeJSFile'), new Source().init().of('NodeJSFolder')]) {
      const text = readFileSync(f, 'utf8');
      expect(rule.in(f.endsWith('/NodeJSFolder.ts') ? new RuledSync().without(text, f) : text), f).toEqual([]);
      expect(text, f).toMatch(/await import\('node:fs\/promises'\)/);
    }
    expect(rule.in("const fs = await import('node:fs');\nfs.readFileSync(this.path, 'utf8');")).toEqual(['sync call readFileSync']); // the seed: a sync fallback
    expect(rule.in("import { readFile } from 'node:fs/promises';\n")).toEqual(['static fs import']); // the seed: a static import
    expect(rule.in("// readFileSync( in a comment\nconst s = 'existsSync(';\n")).toEqual([]); // words as data/comment are not calls
  });

  it('NO STORED PATH: the location is DERIVED — a unit re-parented after construction acts at its NEW place (+ seed -> RED)', async () => {
    const root = new NodeJSFolder().init({
      name: `${tmp}/derived`,
    });
    await root.create();
    const file = new NodeJSFile().init({
      name: 'late.txt',
    });
    root.add(file); // attached AFTER it was made: a stored path would still say 'late.txt'
    await file.write('here');
    expect(readFileSync(`${tmp}/derived/late.txt`, 'utf8')).toBe('here');
    const rule = new StoredPath().init();
    expect([...rule.in(root), ...rule.in(file)]).toEqual([]);
    class Remembers extends NodeJSFile {
      at = '';
      remember(): this {
        this.at = this.path; // the seed: the location STORED as a string
        return this;
      }
    }
    const seeded = new Remembers().init({
      name: 'seed.txt',
    });
    root.add(seeded);
    expect(rule.in(seeded.remember())).toEqual([`Remembers.at stores '${tmp}/derived/seed.txt'`]);
    await root.remove();
  });

  it('NO SWALLOWED ERROR: failures REJECT (missing file read/remove, a path below a missing folder); only exists() answers ENOENT (+ seed -> RED)', async () => {
    const root = new NodeJSFolder().init({
      name: `${tmp}/errors`,
    });
    await root.create();
    const probe = new Propagates().init();
    expect(await probe.violations(root, root.file('missing.txt'))).toEqual([]);
    class Swallows extends NodeJSFile {
      override async read(): Promise<string> {
        try {
          return await super.read();
        } catch {
          return ''; // the seed: an error SWALLOWED into an empty read
        }
      }
    }
    const swallowing = new Swallows().init({
      name: 'swallowed.txt',
    });
    root.add(swallowing);
    expect(await probe.violations(root, swallowing)).toEqual(['Swallows: read() of a missing file did not reject']);
    await expect(root.file('blocker2').exists()).resolves.toBe(false); // ENOENT is an ANSWER for exists() …
    const blocker = root.file('blocker2');
    await blocker.write('x');
    const below = new NodeJSFile().init({
      name: 'inner',
    });
    blocker.add(below);
    await expect(below.exists()).rejects.toThrow(/ENOTDIR/); // … but a NON-ENOENT failure is not swallowed by exists() either
    await root.remove();
  });

  it('the GENERATED JavaScript executes the contract: layout js NodeJSFolder/NodeJSFile round-trip on a temp root', async () => {
    const layout = new M1Catalog().init().homeLayout(); // spec 12 rule 6 (a): js lives in its component
    const load = async (name: string): Promise<Record<string, unknown>> => (await import(pathToFileURL(`${layout.classFolder(name, 'js').path}/${name}.js`).href)) as Record<string, unknown>;
    type JsFile = { read(): Promise<string>; write(t: string): Promise<unknown>; writeAtomic(t: string): Promise<unknown>; exists(): Promise<boolean>; path: string };
    type JsFolder = { create(): Promise<unknown>; list(): Promise<Array<{ name: string }>>; file(n: string): JsFile; remove(): Promise<unknown>; exists(): Promise<boolean> };
    const Folder = (await load('NodeJSFolder'))['NodeJSFolder'] as new () => { init(json: object): JsFolder };
    const root = new Folder().init({ name: `${tmp}/js` });
    await root.create();
    const file = root.file('g.txt');
    await file.write('generated');
    expect(await file.read()).toBe('generated');
    await file.writeAtomic('atomic');
    expect(readFileSync(`${tmp}/js/g.txt`, 'utf8')).toBe('atomic');
    expect((await root.list()).map((u) => u.name)).toEqual(['g.txt']);
    await expect(root.file('missing').read()).rejects.toThrow(/ENOENT/);
    await root.remove();
    expect(await root.exists()).toBe(false);
  });
});

/**
 * AC2: the ONLY classes that reach node:fs are NodeJSFile and NodeJSFolder (spec/component-model.md rule 2). A line is
 * an fs import when its CODE (strings + comments consumed) is an import — `import('')` or `from ''` — and its raw text
 * names fs; a MODELLED body string (the catalog's "const fs = await import('node:fs');") is data, not an import.
 */
class FsImports {
  constructor() {}
  init(): this {
    return this;
  }
  in(file: string): string[] {
    const code = new Code().init();
    return readFileSync(file, 'utf8')
      .split('\n')
      .flatMap((raw, i) => (/\bimport\s*\(\s*''\s*\)|\bfrom\s*''/.test(code.of(raw)) && /['"`](node:)?fs(\/promises)?['"`]/.test(raw) ? [`${file}:${i + 1}`] : []));
  }
  sources(root = 'EAMD.ucp/Components'): string[] {
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (new M1Catalog().isScratch(`${root}/${e.name}`) ? [] : this.sources(`${root}/${e.name}`)) : e.name.endsWith('.ts') ? [`${root}/${e.name}`] : [])).filter((f) => !f.includes('/latest/test/') && !GENERATOR.isGenerated(f));
  }
}

describe('spec/component-model.md AC2 (inc 2) — every file I/O routes through the file units: node:fs ONLY in NodeJSFile/NodeJSFolder', () => {
  it('a derived scan of every src file finds node:fs imported ONLY by NodeJSFile and NodeJSFolder', () => {
    const rule = new FsImports().init();
    const files = rule.sources();
    expect(files.length).toBeGreaterThan(60); // derived; guards only a vacuous pass
    const importers = [...new Set(files.flatMap((f) => rule.in(f)).map((site) => site.replace(/:\d+$/, '')))].sort();
    expect(importers).toEqual([new Source().init().of('NodeJSFile'), new Source().init().of('NodeJSFolder')]); // the two, by exact path — no pattern exemption
  });

  it('is failable: a raw dynamic import, a static import and a bare fs import are SEEN; a modelled body string and a comment are not (seed -> RED)', () => {
    const dir = new Scratch().at(import.meta.url).fixture('web4mda-ac2');
    try {
      writeFileSync(
        `${dir}/Raw.ts`,
        [
          "    const fs = await import('node:fs');",
          "import { readFile } from 'node:fs/promises';",
          "import { existsSync } from 'fs';",
          '            "const fs = await import(\'node:fs\'); // a modelled body string",',
          "// const fs = await import('node:fs'); in a comment",
        ].join('\n'),
      );
      expect(new FsImports().init().in(`${dir}/Raw.ts`).map((s) => s.replace(`${dir}/`, ''))).toEqual(['Raw.ts:1', 'Raw.ts:2', 'Raw.ts:3']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
