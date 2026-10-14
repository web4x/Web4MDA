import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { Child } from './Child.js';

/**
 * The stored ends as the STORE reads them: a model's `partEnds` (each part its own scenario unit, spec/model-json.md
 * rule C) and its `referenceEnds` (IOR strings, rule A/B). A derived end may appear in neither — derived is never stored.
 */
class StoredEnds {
  private stored = new Map<string, Set<string>>();

  constructor() {}

  init(partEnds: Map<string, Record<string, string>>, referenceEnds: Map<string, Record<string, string>>): this {
    for (const source of [partEnds, referenceEnds]) {
      for (const [model, ends] of source) {
        const set = this.stored.get(model) ?? new Set<string>();
        for (const end of Object.keys(ends)) set.add(end);
        this.stored.set(model, set);
      }
    }
    return this;
  }

  /** Every derived end the store would write, as `Model.end` — empty is GREEN. */
  violations(derived: string[]): string[] {
    return derived.filter((d) => {
      const [model = '', end = ''] = d.split('.');
      return this.stored.get(model)?.has(end) === true;
    });
  }
}

/** Ruling 3 (ii): a model's toJSON — what every stored unit IS — carries none of its derived ends (oracle: the catalog's kind derived, not the class's own static). */
class StoredJson {
  constructor() {}

  init(): this {
    return this;
  }

  /** The derived ends of `model` that LEAK into `json`, as `Model.end` — empty is GREEN. */
  leaks(model: string, derived: string[], json: object): string[] {
    return derived.filter((end) => Object.hasOwn(json, end)).map((end) => `${model}.${end}`);
  }
}

/**
 * The store-diff ALLOWANCE of ruling 3 (ii), derived (no hand count), PartsStorage-style against HEAD: a stored unit may
 * change ONLY by losing its one `"imports"` key line; any other byte is RED by path. Before the regen it reads no change,
 * after the regen exactly the allowance, after the regen commit no change again.
 */
class ImportsRemoval {
  private root = '.';

  constructor() {}

  init(root: string = process.cwd()): this {
    this.root = root;
    return this;
  }

  /** The stored units that differ from HEAD (modified, deleted, added) — from git itself, never a list. */
  get paths(): string[] {
    const git = (args: string[]): string[] => String(Child.execFileSync('git', ['-C', this.root, ...args], { encoding: 'utf8' })).split('\n').filter((l) => l !== '');
    return [...new Set([...git(['diff', '--name-only', 'HEAD', '--', '*.scenario.json']), ...git(['ls-files', '--others', '--exclude-standard', '--', '*.scenario.json'])])].sort();
  }

  before(path: string): string {
    try {
      return String(Child.execFileSync('git', ['-C', this.root, 'show', `HEAD:${path}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
    } catch {
      return '';
    }
  }

  after(path: string): string {
    const file = `${this.root}/${path}`;
    return existsSync(file) ? readFileSync(file, 'utf8') : '';
  }

  /** '' when `after` is `before` minus exactly its one `"imports"` key line, else the reason — RED by path. */
  verdict(path: string, before: string, after: string): string {
    if (before === '' || after === '') return `${path}: ${before === '' ? 'added' : 'deleted'} — only an imports key may leave a unit`;
    const lines = before.split('\n');
    const at = lines.findIndex((l) => /^\s*"imports": \[\],?$/.test(l));
    if (at < 0) return `${path}: changed, but it had no "imports" key to lose`;
    const without = [...lines.slice(0, at), ...lines.slice(at + 1)];
    const dangling = at > 0 && !lines[at]?.trimEnd().endsWith(',') ? at - 1 : -1; // the key was LAST: its predecessor loses its comma
    if (dangling >= 0) without[dangling] = (without[dangling] ?? '').replace(/,$/, '');
    if (without.join('\n') !== after) return `${path}: changed beyond the one removed "imports" key`;
    return '';
  }
}

describe('DERIVED ends are never stored (oopPO ruling 3, 2026-10-14: kind derived = rendered, never stored)', () => {
  it('the derived ends are DERIVED from the catalog, and ClassModel.imports is one of them (the gate is not vacuous)', async () => {
    await M1Catalog.load();
    const derived = new M1Catalog().init().classes().flatMap((k) => k.relationships.filter((r) => r.kind === 'derived').map((r) => `${k.name}.${r.name}`));
    expect(derived).toContain('ClassModel.imports');
  });

  it('no stored unit carries a derived end: none is a part end or a reference end — in the catalog AND in the runtime class answer', async () => {
    await M1Catalog.load();
    const catalog = new M1Catalog().init();
    const derived = catalog.classes().flatMap((k) => k.relationships.filter((r) => r.kind === 'derived').map((r) => `${k.name}.${r.name}`));
    expect(new StoredEnds().init(catalog.partEnds(), catalog.referenceEnds()).violations(derived)).toEqual([]);
    expect(Object.keys(ClassModel.partEnds), 'the GENERATED runtime answer the store reads').not.toContain('imports');
  });

  it('a derived end is still RENDERED: the generated ClassModel keeps its imports member', async () => {
    await M1Catalog.load();
    expect(new ClassModel()).toHaveProperty('imports');
  });

  it('is failable: a derived end SEEDED into the stored part ends is RED by name', async () => {
    await M1Catalog.load();
    const catalog = new M1Catalog().init();
    const seeded = new Map(catalog.partEnds());
    seeded.set('ClassModel', { ...(seeded.get('ClassModel') ?? {}), imports: 'ImportModel' });
    expect(new StoredEnds().init(seeded, catalog.referenceEnds()).violations(['ClassModel.imports'])).toEqual(['ClassModel.imports']);
  });

  it('(ii) Model.toJSON — the stored unit — omits every derived end; the derived-end owners are exactly the classes gated here', async () => {
    await M1Catalog.load();
    const owners = new M1Catalog().init().classes().filter((k) => k.relationships.some((r) => r.kind === 'derived'));
    expect(owners.map((k) => k.name), 'a NEW derived-end owner must be added to this gate').toEqual(['ClassModel']);
    const derived = owners[0]?.relationships.filter((r) => r.kind === 'derived').map((r) => r.name) ?? [];
    expect(new StoredJson().init().leaks('ClassModel', derived, new ClassModel().toJSON())).toEqual([]);
    expect(new ClassModel().toJSON()).toHaveProperty('attributes'); // the other members still ARE the JSON
  });

  it('(ii) is failable: a model whose derivedEnds declaration is DROPPED leaks its derived end into toJSON — RED by name', async () => {
    await M1Catalog.load();
    class Leaky extends ClassModel {
      static override get derivedEnds(): Record<string, string> {
        return {};
      }
    }
    expect(new StoredJson().init().leaks('ClassModel', ['imports'], new Leaky().toJSON())).toEqual(['ClassModel.imports']);
  });

  it('(ii) the store changes only by the DERIVED allowance — exactly one removed imports key per class unit; any other byte RED by path', () => {
    const removal = new ImportsRemoval().init();
    const red = removal.paths.map((p) => removal.verdict(p, removal.before(p), removal.after(p))).filter((v) => v !== '');
    console.log(`DerivedEnds store allowance — CHECKED ${removal.paths.length} changed unit(s) vs HEAD`);
    expect(red).toEqual([]);
  });

  it('(ii) the allowance is failable: one extra byte, a unit without imports, an added unit are each RED; the exact removal is GREEN', () => {
    const removal = new ImportsRemoval().init();
    const before = '{\n  "uuid": "u",\n  "imports": [],\n  "attributes": []\n}';
    const last = '{\n  "uuid": "u",\n  "imports": []\n}';
    expect(removal.verdict('a', before, '{\n  "uuid": "u",\n  "attributes": []\n}')).toBe('');
    expect(removal.verdict('b', last, '{\n  "uuid": "u"\n}'), 'the key was last: the comma before it goes too').toBe('');
    expect(removal.verdict('c', before, '{\n  "uuid": "X",\n  "attributes": []\n}')).toMatch(/^c: changed beyond/);
    expect(removal.verdict('d', '{\n  "uuid": "u"\n}', '{\n  "uuid": "v"\n}')).toMatch(/^d: changed, but it had no "imports"/);
    expect(removal.verdict('e', '', '{}')).toMatch(/^e: added/);
  });
});
