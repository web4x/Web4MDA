// test-subject: DefaultFolder
import { readdirSync } from 'node:fs';
import { relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DefaultFile } from '../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { DefaultFolder } from '../src/ts/EAM/layer2/DefaultFolder.js';
import { NodeJSFolder } from '../src/ts/EAM/layer2/NodeJSFolder.js';

/** A folder unit reached the way the store reaches the repo: a chain rooted at '.' — its path reads `./<relative>` (the case readdir NORMALIZES). */
class DotRootedFolder {
  private leafFolder: DefaultFolder = new DefaultFolder();
  constructor() {}
  init(kind: new () => DefaultFolder, dir: string): this {
    this.leafFolder = relative(process.cwd(), dir)
      .split('/')
      .filter((s) => s !== '')
      .reduce((at: DefaultFolder, segment) => at.folder(segment), new kind().init({ name: '.' }));
    return this;
  }
  get leaf(): DefaultFolder {
    return this.leafFolder;
  }
}

/** The ORACLE — a DIFFERENT method: the recursive list() walk prune() used before P6 (one unit per entry, depth first, by name). */
class ListedWalk {
  constructor() {}
  init(): this {
    return this;
  }
  async paths(folder: DefaultFolder): Promise<string[]> {
    if (!(await folder.exists())) return [];
    const out: string[] = [];
    for (const entry of await folder.list()) {
      if (entry instanceof DefaultFolder) out.push(...(await this.paths(entry)));
      else if (entry instanceof DefaultFile) out.push(entry.path);
    }
    return out;
  }
}

/** The SEED — the pre-fix formula: `${parentPath}/${name}` straight from readdir, whose parentPath drops the './' the folder's own path carries. */
class ParentPathFolder extends NodeJSFolder {
  constructor() {
    super();
  }
  override async filePaths(): Promise<string[]> {
    return readdirSync(this.path, { recursive: true, withFileTypes: true })
      .filter((e) => !e.isDirectory())
      .map((e) => `${e.parentPath}/${e.name}`)
      .sort();
  }
  /** The seed makes ITS OWN kind down the chain — otherwise folder() would hand back a plain (fixed) NodeJSFolder at the leaf. */
  protected override get folderKind(): new () => DefaultFolder {
    return ParentPathFolder;
  }
}

describe('Folder.filePaths — ONE recursive listing owned by the folder (P6, oopPO GO (1)): the paths prune() compares, no unit per entry', () => {
  const model = decodeURIComponent(new URL('../model', import.meta.url).pathname); // committed + stable: Definitions AND symlinked part links

  it('NodeJSFolder.filePaths == the recursive list() walk (a different method): the SAME paths in the SAME depth-first, by-name order, links counted as files', async () => {
    const folder = new DotRootedFolder().init(NodeJSFolder, model).leaf;
    expect(folder.path.startsWith('./'), `a dot-rooted folder: ${folder.path}`).toBe(true);
    const listed = await folder.filePaths();
    expect(listed.length, 'the model folder holds files').toBeGreaterThan(10);
    expect(listed.some((p) => p.includes('/scenarios/')), 'its part links (symlinks) are listed too').toBe(true);
    expect(listed).toEqual(await new ListedWalk().init().paths(folder));
  });

  it('every listed path carries the folder\'s OWN path as its prefix — exactly what a derived unit path is (readdir normalizes ./x to x)', async () => {
    const folder = new DotRootedFolder().init(NodeJSFolder, model).leaf;
    const listed = await folder.filePaths();
    expect(listed.filter((p) => !p.startsWith(`${folder.path}/`))).toEqual([]);
  });

  it('is failable: the pre-fix parentPath formula on the SAME dot-rooted folder does NOT equal the walk (seeded -> RED)', async () => {
    const folder = new DotRootedFolder().init(ParentPathFolder, model).leaf;
    const seeded = await folder.filePaths();
    expect(seeded.length).toBeGreaterThan(10);
    const nested = seeded.filter((p) => p.includes('/scenarios/')); // readdir keeps the given './' for TOP-level entries only; every NESTED parentPath is normalized
    expect(nested.length, 'the model folder holds nested entries').toBeGreaterThan(0);
    expect(nested.filter((p) => !p.startsWith(`${folder.path}/`)), 'the seed loses the ./ prefix on every NESTED path').toEqual(nested);
    expect(seeded).not.toEqual(await new ListedWalk().init().paths(folder));
  });

  it('a folder that is not there answers NO paths — never throws for a missing folder', async () => {
    expect(await new DotRootedFolder().init(NodeJSFolder, `${model}/zzFilePathsSeedAbsent`).leaf.filePaths()).toEqual([]);
  });

  it('DefaultFolder (the contract) REFUSES by name — no I/O behind it', async () => {
    await expect(new DotRootedFolder().init(DefaultFolder, model).leaf.filePaths()).rejects.toThrow(/^DefaultFolder\.filePaths\(\): the folder-unit contract has no I\/O here/);
  });
});
