// test-subject: DefaultFolder
import { describe, expect, it } from 'vitest';
import { BrowserFolder } from '../src/ts/EAM/layer4/BrowserFolder.js';
import { DefaultFolder } from '../src/ts/EAM/layer2/DefaultFolder.js';
import { NodeJSFolder } from '../src/ts/EAM/layer2/NodeJSFolder.js';

/** A folder unit whose path IS an absolute directory: the chain root is named '/<top>' (an empty name defaults to the class name). */
class AbsoluteFolder {
  private leafFolder: DefaultFolder = new DefaultFolder();
  constructor() {}
  init(kind: new () => DefaultFolder, dir: string): this {
    const [top = '', ...below] = dir.replace(/\/$/, '').split('/').slice(1);
    this.leafFolder = below.reduce((at: DefaultFolder, segment) => at.folder(segment), new kind().init({ name: `/${top}` }));
    return this;
  }
  get leaf(): DefaultFolder {
    return this.leafFolder;
  }
}

describe('Folder.existsSync — the SYNC existence check a reader may ask (oopPO ruling 2026-10-12, P2b′): Node implements, everyone else REFUSES BY NAME', () => {
  const here = decodeURIComponent(new URL('.', import.meta.url).pathname);

  it('NodeJSFolder answers TRUE for a directory that exists (this test\'s own folder)', () => {
    expect(new AbsoluteFolder().init(NodeJSFolder, here).leaf.existsSync()).toBe(true);
  });

  it('NodeJSFolder answers FALSE for a directory that does not exist — never throws for a missing path', () => {
    expect(new AbsoluteFolder().init(NodeJSFolder, `${here}gen/zzExistsSyncSeedAbsent`).leaf.existsSync()).toBe(false);
  });

  it('NodeJSFolder answers FALSE for a FILE (a directory check, not a path check)', () => {
    expect(new AbsoluteFolder().init(NodeJSFolder, decodeURIComponent(new URL(import.meta.url).pathname)).leaf.existsSync()).toBe(false);
  });

  it('DefaultFolder (the contract) REFUSES by name — no I/O behind it', () => {
    expect(() => new AbsoluteFolder().init(DefaultFolder, here).leaf.existsSync()).toThrow(/^DefaultFolder\.existsSync\(\): the folder-unit contract has no I\/O here/);
  });

  it('BrowserFolder REFUSES by name — a browser cannot answer synchronously', () => {
    expect(() => new AbsoluteFolder().init(BrowserFolder, here).leaf.existsSync()).toThrow(/^BrowserFolder\.existsSync\(\)/);
  });
});
