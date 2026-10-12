// test-subject: M1Layout — its assertions check M1Layout.storeOutputFolder, the ONE owner of the store-output name (oopPO F2)
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M1Layout } from '../src/ts/EAM/layer2/M1Layout.js';

/**
 * oopPO F2 (ruling A, condition 2): the store-output folder NAME has ONE owner — the class that DECLARES `storeOutputFolder`.
 * Both the owner and the name are READ (catalog + layout), never typed here: this gate must not embody the literal it hunts.
 */
class StoreOutputOwner {
  private ownerName = '';
  private folderName = '';
  constructor() {}
  init(catalog: M1Catalog): this {
    const method = M1Layout.prototype.storeOutputFolder.name;
    const owner = catalog.classes().find((c) => c.methods.some((m) => m.name === method));
    if (owner === undefined) throw new Error(`no catalogued class declares ${method} — the store-output folder has no owner`);
    this.ownerName = owner.name;
    const any = catalog.classes()[0]?.name ?? '';
    this.folderName = M1Layout.pathsOnly(catalog).storeOutputFolder(any).path.split('/').pop() ?? '';
    return this;
  }
  get owner(): string {
    return this.ownerName;
  }
  get folder(): string {
    return this.folderName;
  }
}

/** The string literals of one src file that carry the store-output folder name — comments removed, literals kept. */
class SrcLiterals {
  private owner = new StoreOutputOwner();
  constructor() {}
  init(owner: StoreOutputOwner): this {
    this.owner = owner;
    return this;
  }
  /** file = class: `X.ts`, `X.class.ts`, `X.interface.ts`, `X.js`, `X.class.thing` all hold class X. */
  classOf(file: string): string {
    return (file.split('/').pop() ?? '').split('.')[0] ?? '';
  }
  /** 'file: literal' for every literal naming the folder, unless the file holds the owner. */
  scan(file: string, text: string): string[] {
    if (this.classOf(file) === this.owner.owner) return [];
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
    const name = new RegExp(String.raw`\b${this.owner.folder}\b`);
    return [...code.matchAll(/(['"`])(?:\\[\s\S]|(?!\1)[^\\])*\1/g)].map((m) => m[0]).filter((l) => name.test(l)).map((l) => `${file}: ${l}`);
  }
}

/** Every CODE file below a component's latest/src (every target: ts, js, thinglish.ts, thinglish.js, thinglish) — derived walk. */
class SrcFiles {
  constructor() {}
  init(): this {
    return this;
  }
  under(root: string): string[] {
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => {
      const p = join(root, e.name);
      if (e.isDirectory()) return new M1Catalog().isScratch(p) || e.name === 'node_modules' ? [] : this.under(p);
      return /\/latest\/src\//.test(p) && /\.(ts|js|thing)$/.test(p) ? [p] : [];
    });
  }
}

describe('F2 — the store-output folder name has ONE owner (oopPO ruling A, condition 2)', () => {
  let owner = new StoreOutputOwner();
  beforeAll(async () => {
    await M1Catalog.load();
    owner = new StoreOutputOwner().init(new M1Catalog().init());
  });

  it('no src file except the owner\'s carries the store-output folder name as a LITERAL (every target, comments excluded; owner and name READ, never typed)', () => {
    expect(owner.owner, 'the owner is the class that declares storeOutputFolder').toBe(M1Layout.name);
    expect(owner.folder.length, 'non-vacuous: the layout names a folder').toBeGreaterThan(0);
    const files = new SrcFiles().init().under('EAMD.ucp/Components');
    expect(files.length, 'non-vacuous: the walk sees the src of every target').toBeGreaterThan(200);
    const scan = new SrcLiterals().init(owner);
    expect(files.flatMap((f) => scan.scan(f, readFileSync(f, 'utf8')))).toEqual([]);
    const held = files.filter((f) => scan.classOf(f) === owner.owner);
    expect(held.length, 'the owner is rendered in several targets').toBeGreaterThan(1);
    expect(held.every((f) => new RegExp(String.raw`['"\x60]${owner.folder}['"\x60]`).test(readFileSync(f, 'utf8'))), 'the owner itself DOES hold the literal (the gate looks at the right text)').toBe(true);
  });

  it('is failable BY FILE: the literal in another class is RED naming that file; the same text in the owner, or in a comment, stays GREEN', () => {
    const scan = new SrcLiterals().init(owner);
    const seeded = `const root = \`\${parent}/latest/model/${owner.folder}\`;\nconst other = '${owner.folder}';`;
    expect(scan.scan('x/ScenarioIndex.ts', seeded)).toEqual([`x/ScenarioIndex.ts: \`\${parent}/latest/model/${owner.folder}\``, `x/ScenarioIndex.ts: '${owner.folder}'`]);
    expect(scan.scan(`x/${owner.owner}.class.js`, seeded)).toEqual([]);
    expect(scan.scan('x/ScenarioIndex.ts', `/** the ${owner.folder} folder */\nconst a = 1; // its ${owner.folder}`)).toEqual([]);
  });
});
