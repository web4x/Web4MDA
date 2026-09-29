import { describe, expect, it } from 'vitest';
import { AttributeModel } from '../src/AttributeModel.js';
import { ClassModel } from '../src/ClassModel.js';
import { DefaultFile } from '../src/DefaultFile.js';
import { DefaultFolder } from '../src/DefaultFolder.js';
import { M1Catalog } from '../src/MOF/M1/M1Catalog.js';

/** AC2's catalog scan: every class whose model STORES a path. Empty = no stored path anywhere (spec/eamd-ucp.md rule 1). */
class StoredPaths {
  private classes: ClassModel[] = [];
  constructor() {}
  init(classes: ClassModel[]): this {
    this.classes = classes;
    return this;
  }
  violations(): string[] {
    return this.classes.flatMap((c) => c.attributes.filter((a) => /^path$/i.test(a.name)).map((a) => `${c.name}.${a.name}`));
  }
}

/** A tree a/b/readme.md plus a second root c — the fixture re-parenting moves b between. */
class Tree {
  readonly a = new DefaultFolder().init({ name: 'a' });
  readonly b = new DefaultFolder().init({ name: 'b' });
  readonly c = new DefaultFolder().init({ name: 'c' });
  readonly readme = new DefaultFile().init({ name: 'readme.md' });
  constructor() {}
  init(): this {
    this.a.add(this.b.add(this.readme));
    return this;
  }
}

describe('UcpComponent — paths are DERIVED (spec/eamd-ucp.md rule 1, AC2)', () => {
  it('AC2 — no model stores a path: the catalog attribute scan is empty', () => {
    expect(new StoredPaths().init(new M1Catalog().init().classes()).violations()).toEqual([]);
  });

  it('AC2 is failable: a seeded `path` attribute on any catalogued model is RED, named', () => {
    const classes = new M1Catalog().init().classes();
    const seeded = classes.find((c) => c.name === 'FileModel');
    if (seeded === undefined) throw new Error('fixture: FileModel');
    seeded.attributes.push(new AttributeModel().init({ name: 'path', type: '', visibility: 'public', initializer: "''" }));
    expect(new StoredPaths().init(classes).violations()).toEqual(['FileModel.path']);
  });

  it('path and breadcrumb are derived from the parent chain; a file is its folder path plus its name', () => {
    const t = new Tree().init();
    expect(t.readme.path).toBe('a/b/readme.md');
    expect(t.b.breadcrumb.map((f) => f.name)).toEqual(['a', 'b']);
    expect(t.readme.breadcrumb.map((f) => f.name)).toEqual(['a', 'b', 'readme.md']);
    expect(t.a.path).toBe('a'); // a root is its own name
    expect(t.b.parent).toBe(t.a); // add() sets the parent
  });

  it('AC2 — RE-PARENTING a folder changes the path and breadcrumb of EVERY descendant', () => {
    const t = new Tree().init();
    t.c.add(t.b);
    expect(t.b.path).toBe('c/b');
    expect(t.readme.path).toBe('c/b/readme.md');
    expect(t.readme.breadcrumb.map((f) => f.name)).toEqual(['c', 'b', 'readme.md']);
  });

  it('AC2 re-parenting is failable: a folder that STORED its path would not move — and the check sees it', () => {
    class Stored extends DefaultFolder {
      override get path(): string {
        return 'a/b'; // the defect the rule forbids: a path captured once and kept
      }
    }
    const a = new DefaultFolder().init({ name: 'a' });
    const c = new DefaultFolder().init({ name: 'c' });
    const b = new Stored().init({ name: 'b' });
    a.add(b);
    c.add(b);
    expect(b.path).not.toBe('c/b'); // the derived-path assertion above would be RED for it
  });
});
