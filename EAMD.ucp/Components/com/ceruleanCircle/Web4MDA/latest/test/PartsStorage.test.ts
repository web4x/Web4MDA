import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2TypescriptClass } from '../../MOF/M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';
import { Child } from './Child.js';
import { TrackedTree } from './TrackedTree.js';

/**
 * PARTS storage gate (oopPO ruling 2 + A1, 2026-10-14): moving the 7 part arrays from attributes to relationship ends of
 * kind `part`, with a modelled `position`, changes the STORE only by a DERIVED allowance — the remodelled class units and
 * their part ends (by uuid, from the model), plus exactly ONE added `"position"` key per relationship unit. Every other
 * stored byte is identical. Compared against HEAD, so it is the gate whoever regenerates runs: before the regen it reads
 * no change (CHECKED 0), after it reads exactly the allowance, after the regen commit it reads no change again.
 */
class PartsAllowance {
  private remodelled: Set<string> = new Set();

  constructor() {}

  /** The allowance, derived from the catalog: every class with a `part` end, and each such end (they reuse the moved attributes' uuids). */
  init(classes: ClassModel[]): this {
    for (const c of classes.filter((k) => k.relationships.some((r) => r.kind === 'part'))) {
      this.remodelled.add(c.uuid);
      for (const r of c.relationships.filter((e) => e.kind === 'part')) this.remodelled.add(r.uuid);
    }
    return this;
  }

  get size(): number {
    return this.remodelled.size;
  }

  /** '' when a stored unit's change is inside the allowance, else the reason — RED by path. `''` text = file absent on that side. */
  verdict(path: string, before: string, after: string): string {
    if (this.remodelled.has(this.uuidOf(after !== '' ? after : before))) return '';
    if (before === '' || after === '') return `${path}: ${before === '' ? 'added' : 'deleted'}, and not a remodelled unit`;
    const lines = after.split('\n');
    const at = lines.findIndex((l) => /^\s*"position": -?\d+,$/.test(l));
    if (at < 0) return `${path}: changed without the one allowed "position" key`;
    if (!/^\s*"kind": "/m.test(before)) return `${path}: a "position" key on a unit that is not a relationship`;
    if ([...lines.slice(0, at), ...lines.slice(at + 1)].join('\n') !== before) return `${path}: changed beyond the one added "position" key`;
    return '';
  }

  /** Whether an allowed change was a remodelled unit (vs. an added position key) — for the printed counts. */
  isRemodelled(text: string): boolean {
    return this.remodelled.has(this.uuidOf(text));
  }

  /** The unit's own uuid: the first `"uuid"` KEY (the IOR line carries it only inside a string). */
  private uuidOf(text: string): string {
    return /"uuid": "([0-9a-f-]{36})"/.exec(text)?.[1] ?? '';
  }
}

/** The stored units that differ from HEAD (modified, deleted, added) — from git itself, never a list. */
class StoreChanges {
  private root = '.';

  constructor() {}

  init(root: string = process.cwd()): this {
    this.root = root;
    return this;
  }

  get paths(): string[] {
    const git = (args: string[]): string[] => String(Child.execFileSync('git', ['-C', this.root, ...args], { encoding: 'utf8' })).split('\n').filter((l) => l !== '');
    const tracked = git(['diff', '--name-only', 'HEAD', '--', '*.scenario.json']);
    const added = git(['ls-files', '--others', '--exclude-standard', '--', '*.scenario.json']);
    return [...new Set([...tracked, ...added])].sort();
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
}

/** The own field names of a rendered (or written) class, in order — what "declared order" means for the gate. */
class FieldOrder {
  constructor() {}
  init(): this {
    return this;
  }
  of(source: string): string[] {
    return source
      .split('\n')
      .map((l) => /^ {2}(?:override )?(\w+)(?:\?)?: [^=]+ = /.exec(l)?.[1])
      .filter((n): n is string => n !== undefined);
  }
}

describe('PARTS storage (oopPO ruling 2 + A1): the store changes only by the DERIVED allowance', () => {
  it('the allowance is derived from the model: 3 remodelled classes + their 6 part ends (ClassModel.imports left: DERIVED, oopPO ruling 3)', async () => {
    await M1Catalog.load();
    const classes = new M1Catalog().init().classes();
    const owners = classes.filter((k) => k.relationships.some((r) => r.kind === 'part')).map((k) => k.name).sort();
    const parts = classes.flatMap((k) => k.relationships.filter((r) => r.kind === 'part'));
    // oopPO ruling (2026-10-14): no hand count — the part ends are DERIVED twice, independently: from git's tracked
    // model Definitions (the stored form, counted by git via TrackedTree) and from the loaded catalog; the two must be EQUAL.
    const declared = new TrackedTree()
      .init()
      .list('EAMD.ucp/Components/**/latest/model/*Definition.ts')
      .map((p) => ({ name: (p.split('/').pop() ?? '').replace(/Definition\.ts$/, ''), n: (readFileSync(p, 'utf8').match(/kind: 'part'/g) ?? []).length }))
      .filter((d) => d.n > 0);
    expect(declared.length, 'git sees part-declaring Definitions').toBeGreaterThan(0);
    expect(owners).toEqual(declared.map((d) => d.name).sort());
    expect(new PartsAllowance().init(classes).size).toBe(owners.length + parts.length);
    expect(parts.length).toBe(declared.reduce((sum, d) => sum + d.n, 0));
  });

  it('every stored unit differing from HEAD is inside the allowance — counts printed, any other byte RED by path', async () => {
    await M1Catalog.load();
    const allowance = new PartsAllowance().init(new M1Catalog().init().classes());
    const store = new StoreChanges().init();
    const changed = store.paths;
    const red: string[] = [];
    let remodelled = 0;
    let positioned = 0;
    for (const path of changed) {
      const before = store.before(path);
      const after = store.after(path);
      const reason = allowance.verdict(path, before, after);
      if (reason !== '') red.push(reason);
      else if (allowance.isRemodelled(after !== '' ? after : before)) remodelled++;
      else positioned++;
    }
    console.log(`PARTS storage: CHECKED ${changed.length} changed stored units · ALLOWED remodelled ${remodelled} · ALLOWED +position ${positioned} · RED ${red.length}`);
    expect(red).toEqual([]);
  });

  it('is failable: one extra changed byte, a position on a non-relationship, a foreign added unit are each RED; the exact allowance is GREEN', () => {
    const owner = '11111111-1111-4111-8111-111111111111';
    const end = '22222222-2222-4222-8222-222222222222';
    const allowance = new PartsAllowance().init([
      new ClassModel().init({ uuid: owner, name: 'Owner', level: 'M1', language: '', namespace: 'x', relationships: [] }),
    ]);
    const part = new RelationshipModel().init({ uuid: end, name: 'parts', kind: 'part', source: 'Owner', target: 'Part', multiplicity: '0..n', redefines: '', initializer: '' });
    const real = new PartsAllowance().init([new ClassModel().init({ uuid: owner, name: 'Owner', level: 'M1', language: '', namespace: 'x', relationships: [part] })]);
    const relationship = '{\n  "model": {\n    "uuid": "33333333-3333-4333-8333-333333333333",\n    "kind": "contains",\n    "isTypeOnly": false,\n    "links": []\n  }\n}\n';
    const plus = relationship.replace('    "isTypeOnly": false,\n', '    "isTypeOnly": false,\n    "position": -1,\n');
    expect(allowance.verdict('r.json', relationship, plus)).toBe(''); // GREEN: exactly one added position key
    expect(allowance.verdict('r.json', relationship, plus.replace('"contains"', '"containz"'))).toMatch(/r\.json: changed beyond/); // the seed: one extra byte
    const attribute = relationship.replace('    "kind": "contains",\n', '    "type": "string",\n');
    expect(allowance.verdict('a.json', attribute, attribute.replace('    "isTypeOnly": false,\n', '    "isTypeOnly": false,\n    "position": 0,\n'))).toMatch(/a\.json: a "position" key on a unit that is not a relationship/);
    expect(allowance.verdict('n.json', '', relationship)).toMatch(/n\.json: added, and not a remodelled unit/);
    expect(real.verdict('p.json', '', relationship.replace('33333333-3333-4333-8333-333333333333', end))).toBe(''); // a remodelled part end may be added
    expect(real.verdict('o.json', relationship.replace('33333333-3333-4333-8333-333333333333', owner), '')).toBe(''); // and a remodelled unit may change
  });

  it('declared order is gated: the rendered fields equal src; SWAPPING two declared positions REDs by class.field', async () => {
    await M1Catalog.load();
    const catalog = new M1Catalog().init();
    const ts = new M2TypescriptClass().init();
    const order = new FieldOrder().init();
    for (const name of ['MethodModel', 'ModelUnit']) {
      const src = readFileSync(new URL(`../src/ts/EAM/layer3/${name}.ts`, import.meta.url), 'utf8');
      const made = ts.createExisting(catalog).find((m) => m.name === name);
      expect(made, name).toBeDefined();
      expect(order.of(made?.toSource() ?? ''), name).toEqual(order.of(src));
    }
    const unit = catalog.classes().find((k) => k.name === 'ModelUnit');
    const references = unit?.relationships.find((r) => r.kind === 'part' && r.name === 'references');
    if (unit === undefined || references === undefined) throw new Error('fixture: ModelUnit.references part end');
    references.position = 0; // the seed: references swapped with uuid
    const seeded = order.of(ts.create(unit).toSource());
    const src = order.of(readFileSync(new URL('../src/ts/EAM/layer3/ModelUnit.ts', import.meta.url), 'utf8'));
    const first = seeded.findIndex((f, i) => f !== src[i]);
    expect(first).toBeGreaterThanOrEqual(0);
    expect(`ModelUnit.${seeded[first]}`).toBe('ModelUnit.references'); // RED names the class.field
  });
});
