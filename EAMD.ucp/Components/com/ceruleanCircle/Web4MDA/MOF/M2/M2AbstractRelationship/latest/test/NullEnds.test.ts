import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../../../M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';

/**
 * Every `0..1` relationship END the model declares, by class — DERIVED from the catalog, never a hand list
 * (plan 2026-10-14 R3, rule 5 / Thinglish convention 9: an empty association is `null`, never `undefined`).
 */
class OptionalEnds {
  private pairs: Array<{ cls: string; end: string }> = [];
  constructor() {}
  init(catalog: M1Catalog = new M1Catalog().init()): this {
    this.pairs = catalog
      .classes()
      .flatMap((c) =>
        c.relationships
          .filter((r) => (r.kind === 'contains' || r.kind === 'containedBy') && r.name !== '' && !r.multiplicity.endsWith('n'))
          .map((r) => ({ cls: c.name, end: r.name })),
      );
    return this;
  }
  get all(): Array<{ cls: string; end: string }> {
    return this.pairs;
  }
}

/** The files a class is held/generated in: `latest/src/**` named by the class (file = class) — TS, JS, Thinglish.ts/.js. */
class ClassFiles {
  private byClass: Map<string, string[]> = new Map();
  constructor() {}
  init(root: string = 'EAMD.ucp/Components'): this {
    for (const f of readdirSync(root, { recursive: true, encoding: 'utf8' }) as string[]) {
      if (!f.includes('/latest/src/') || f.includes('/test/')) continue;
      const m = /\/([A-Za-z]\w*)(?:\.class|\.interface)?\.(?:ts|js)$/.exec(f);
      if (m === null || m[1] === undefined) continue;
      this.byClass.set(m[1], [...(this.byClass.get(m[1]) ?? []), `${root}/${f}`]);
    }
    return this;
  }
  of(cls: string): string[] {
    return this.byClass.get(cls) ?? [];
  }
}

/** Does `text` declare, type or initialise the end `end` as `undefined`? (field, abstract getter, getter, object-literal init) */
class UndefinedEnd {
  private end = '';
  constructor() {}
  init(end: string): this {
    this.end = end;
    return this;
  }
  in(text: string): boolean {
    const e = this.end;
    const declared = new RegExp(`^\\s*(?:(?:override|abstract|readonly|public|static)\\s+)*(?:get\\s+)?${e}\\s*(?:\\(\\))?\\s*(?::[^=;{]*\\bundefined\\b|=\\s*undefined\\s*;)`, 'm');
    const initialised = new RegExp(`\\b${e}:\\s*undefined\\b`);
    return declared.test(text) || initialised.test(text);
  }
}

describe('R3 (plan 2026-10-14, rule 5) — every 0..1 relationship end is `T | null`, never `undefined`', () => {
  it('no relationship end is declared or initialised `undefined` in any held or generated source (derived over the model ends; CHECKED/TOTAL reported)', () => {
    const ends = new OptionalEnds().init().all;
    const files = new ClassFiles().init();
    const red: string[] = [];
    let checked = 0;
    for (const { cls, end } of ends) {
      const paths = files.of(cls);
      if (paths.length === 0) continue;
      checked += 1;
      for (const p of paths) if (new UndefinedEnd().init(end).in(readFileSync(p, 'utf8'))) red.push(`${cls}.${end} @ ${p}`);
    }
    expect({ CHECKED: checked, TOTAL: ends.length }).toEqual({ CHECKED: ends.length, TOTAL: ends.length }); // every end's class has a source
    expect(ends.length).toBeGreaterThan(5); // derived above; this guard only stops a vacuous pass
    expect(red).toEqual([]);
  });

  it('is failable: an `undefined` end SEEDED into a real held source is named by class.end (field, abstract getter, getter, init literal — seed -> RED)', () => {
    const { cls, end } = new OptionalEnds().init().all.find((x) => x.end === 'parent') ?? { cls: '', end: '' };
    expect(cls).not.toBe('');
    const held = new ClassFiles().init().of(cls).find((p) => p.includes('/src/ts/')) ?? '';
    const text = readFileSync(held, 'utf8');
    const probe = new UndefinedEnd().init(end);
    expect(probe.in(text)).toBe(false); // GREEN before the seed
    const seeds = [
      text.replace(/^(\s+parent: \w+) \| null = null;/m, '$1 | undefined = undefined;'),
      `${text}\nabstract class S {\n  abstract get parent(): Tree | undefined;\n}\n`,
      `${text}\nclass G {\n  get parent(): Tree | undefined {\n    return undefined;\n  }\n}\n`,
      `${text}\nconst x = { parent: undefined };\n`,
      `${text}\nclass E {\n  parent = undefined;\n}\n`,
    ];
    for (const seeded of seeds) {
      expect(seeded).not.toBe(text);
      expect(probe.in(seeded), seeded.slice(-60)).toBe(true);
    }
    expect(new UndefinedEnd().init('parent').in('  parent: Tree | null = null;\n  get parent(): Tree | null {\n')).toBe(false); // the R3 form is NOT flagged
  });
});
