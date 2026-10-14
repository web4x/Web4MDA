import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { M2TypescriptClass } from '../../MOF/M2/M2TypescriptClass/latest/src/ts/EAM/layer2/M2TypescriptClass.js';
import { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';
import { Child } from './Child.js';
import { TrackedTree } from './TrackedTree.js';

/**
 * PARTS storage gate (oopPO ruling 2 + A1, 2026-10-14): remodelling fields into relationship ends of kind `part`
 * changes the STORE only by a DERIVED allowance — the remodelled class units and their part ends (by uuid, from the
 * model), plus the keys the transition ADDS to every other relationship unit. Every other stored byte is identical.
 * Transitions: PARTS (7 part arrays, one added `"position"` key — landed) → RC3 (oopPO b3c63bd2/3c927525 + ruling A:
 * a component's own `model` becomes a part end; RelationshipModel gains `type` + `visibility`, written by A1 with their
 * defaults → exactly TWO added keys `"type": ""` and `"visibility": "public"` per relationship unit). Compared against HEAD, so it is the gate whoever regenerates runs: before the regen it reads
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

  /** The keys RC3 adds to every non-remodelled relationship unit — with their DEFAULT values only (ruling A + A1). */
  private static readonly added: RegExp[] = [/^\s*"type": "",$/, /^\s*"visibility": "public",$/];

  /** '' when a stored unit's change is inside the allowance, else the reason — RED by path. `''` text = file absent on that side. */
  verdict(path: string, before: string, after: string): string {
    if (this.remodelled.has(this.uuidOf(after !== '' ? after : before))) return '';
    if (before === '' || after === '') return `${path}: ${before === '' ? 'added' : 'deleted'}, and not a remodelled unit`;
    const lines = after.split('\n');
    const at = PartsAllowance.added.map((k) => lines.findIndex((l) => k.test(l)));
    if (at.some((i) => i < 0)) return `${path}: changed without the two allowed "type"/"visibility" keys`;
    if (!/^\s*"kind": "/m.test(before)) return `${path}: "type"/"visibility" keys on a unit that is not a relationship`;
    if (lines.filter((_, i) => !at.includes(i)).join('\n') !== before) return `${path}: changed beyond the two added "type"/"visibility" keys`;
    return '';
  }

  /** Whether an allowed change was a remodelled unit (vs. the two added keys) — for the printed counts. */
  isRemodelled(text: string): boolean {
    return this.remodelled.has(this.uuidOf(text));
  }

  /** The unit's own uuid: the first `"uuid"` KEY (the IOR line carries it only inside a string); a LINK unit (a symlink into
   *  the Index — git shows its target path) is the uuid its target file is named by. */
  uuidOf(text: string): string {
    return /"uuid": "([0-9a-f-]{36})"/.exec(text)?.[1] ?? /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.scenario\.json\s*$/.exec(text)?.[1] ?? '';
  }
}

/**
 * The model elements this change EDITS, derived from git's own diff of the model Definitions vs HEAD (never a list):
 * each changed line's OWNER (the nearest enclosing `uuid:` by indentation, in the file version the line belongs to),
 * plus the CLASS of a member that is added or removed. The two RC3 keys inserted into every relationship literal with
 * their DEFAULT values are NOT an edit — they are the +type/visibility allowance, checked byte-exact below.
 */
class EditedElements {
  private uuids: Set<string> = new Set();
  private static readonly insertedKey = /^\s*(type: '',|visibility: 'public',)$/;
  private static readonly uuidLine = /^(\s*)uuid: '([0-9a-f-]{36})',$/;

  constructor() {}

  init(root: string = process.cwd()): this {
    const git = (args: string[]): string => String(Child.execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
    for (const path of git(['diff', '--name-only', 'HEAD', '--', '*Definition.ts']).split('\n').filter((l) => l !== '')) {
      const now = existsSync(`${root}/${path}`) ? readFileSync(`${root}/${path}`, 'utf8').split('\n') : [];
      let was: string[] = [];
      try {
        was = git(['show', `HEAD:${path}`]).split('\n');
      } catch {
        was = [];
      }
      let oldAt = 0;
      let newAt = 0;
      for (const line of git(['diff', '-U0', 'HEAD', '--', path]).split('\n')) {
        const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
        if (hunk !== null) {
          oldAt = Number(hunk[1]) - 1;
          newAt = Number(hunk[2]) - 1;
          continue;
        }
        if (line.startsWith('---') || line.startsWith('+++')) continue;
        if (line.startsWith('-')) for (const u of this.owners(was, oldAt++)) this.uuids.add(u);
        else if (line.startsWith('+')) for (const u of this.owners(now, newAt++)) this.uuids.add(u);
      }
    }
    return this;
  }

  has(uuid: string): boolean {
    return this.uuids.has(uuid);
  }

  get size(): number {
    return this.uuids.size;
  }

  /** SEEDS only: the edited set as given (the real gate always derives it from git via init). */
  given(uuids: string[]): this {
    this.uuids = new Set(uuids);
    return this;
  }

  /** The owner(s) of changed line `at`: an inserted default key owns nothing; a uuid line is its element + the file's class;
   *  else walk up — a structural line at a lower indent narrows the limit; the first uuid line within it owns. */
  owners(lines: string[], at: number): string[] {
    const line = lines[at] ?? '';
    if (EditedElements.insertedKey.test(line)) return [];
    const own = EditedElements.uuidLine.exec(line);
    if (own !== null) {
      const cls = lines.map((l) => EditedElements.uuidLine.exec(l)).find((m) => m !== null); // the class: the file's first uuid
      return [own[2] ?? '', ...(cls ? [cls[2] ?? ''] : [])];
    }
    let limit = line.length - line.trimStart().length;
    for (let i = at - 1; i >= 0; i--) {
      const l = lines[i] ?? '';
      if (l.trim() === '') continue;
      const indent = l.length - l.trimStart().length;
      const m = EditedElements.uuidLine.exec(l);
      if (m !== null && indent <= limit) return [m[2] ?? ''];
      if (indent < limit) limit = indent;
    }
    return [];
  }
}

/** The ONE per-unit decision, used by the real gate AND its seeds: the allowance first, then the edited-element arm. */
class StoreJudge {
  private allowance: PartsAllowance = new PartsAllowance();
  private edited: EditedElements = new EditedElements();

  constructor() {}

  init(allowance: PartsAllowance, edited: EditedElements): this {
    this.allowance = allowance;
    this.edited = edited;
    return this;
  }

  /** `['', how]` when allowed (how = remodelled / keyed / edited), else `[reason, 'red']` — RED by path. */
  judge(path: string, before: string, after: string): [string, 'remodelled' | 'keyed' | 'edited' | 'red'] {
    const reason = this.allowance.verdict(path, before, after);
    const text = after !== '' ? after : before;
    if (reason === '') return ['', this.allowance.isRemodelled(text) ? 'remodelled' : 'keyed'];
    if (this.edited.has(this.allowance.uuidOf(text))) return ['', 'edited'];
    return [reason, 'red'];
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
  it('the allowance is derived from the model: every part-declaring class + its part ends, counted twice independently (git Definitions vs catalog) — RC3 adds UcpUnit + its own model', async () => {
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
    const edited = new EditedElements().init();
    const changed = store.paths;
    const red: string[] = [];
    let remodelled = 0;
    let keyed = 0;
    let byEdit = 0;
    const judge = new StoreJudge().init(allowance, edited);
    for (const path of changed) {
      const [reason, how] = judge.judge(path, store.before(path), store.after(path));
      if (how === 'red') red.push(reason);
      else if (how === 'edited') byEdit++; // the unit of a model element this change EDITS (derived from the Definition diff)
      else if (how === 'remodelled') remodelled++;
      else keyed++;
    }
    console.log(`PARTS storage: CHECKED ${changed.length} changed stored units · ALLOWED remodelled ${remodelled} · ALLOWED +type/visibility ${keyed} · ALLOWED edited-element ${byEdit} (of ${edited.size} edited) · RED ${red.length}`);
    expect(red).toEqual([]);
  });

  it('is failable: one extra changed byte, one key missing, a non-default value, the keys on a non-relationship, a foreign added unit are each RED; the exact allowance is GREEN', () => {
    const owner = '11111111-1111-4111-8111-111111111111';
    const end = '22222222-2222-4222-8222-222222222222';
    const allowance = new PartsAllowance().init([
      new ClassModel().init({ uuid: owner, name: 'Owner', level: 'M1', language: '', namespace: 'x', relationships: [] }),
    ]);
    const part = new RelationshipModel().init({ uuid: end, name: 'parts', kind: 'part', source: 'Owner', target: 'Part', multiplicity: '0..n', redefines: '', type: '', visibility: 'public', initializer: '' });
    const real = new PartsAllowance().init([new ClassModel().init({ uuid: owner, name: 'Owner', level: 'M1', language: '', namespace: 'x', relationships: [part] })]);
    const relationship = '{\n  "model": {\n    "uuid": "33333333-3333-4333-8333-333333333333",\n    "kind": "contains",\n    "isTypeOnly": false,\n    "links": []\n  }\n}\n';
    const keys = '    "type": "",\n    "visibility": "public",\n';
    const plus = relationship.replace('    "isTypeOnly": false,\n', `${keys}    "isTypeOnly": false,\n`);
    expect(allowance.verdict('r.json', relationship, plus)).toBe(''); // GREEN: exactly the two added keys, default values
    expect(allowance.verdict('r.json', relationship, plus.replace('"contains"', '"containz"'))).toMatch(/r\.json: changed beyond/); // the seed: one extra byte
    expect(allowance.verdict('r.json', relationship, plus.replace('    "visibility": "public",\n', ''))).toMatch(/r\.json: changed without the two allowed/); // one key missing
    expect(allowance.verdict('r.json', relationship, plus.replace('"public"', '"protected"'))).toMatch(/r\.json: changed without the two allowed/); // a non-default value
    const attribute = relationship.replace('    "kind": "contains",\n', '    "type": "string",\n');
    expect(allowance.verdict('a.json', attribute, attribute.replace('    "isTypeOnly": false,\n', `${keys}    "isTypeOnly": false,\n`))).toMatch(/a\.json: "type"\/"visibility" keys on a unit that is not a relationship/);
    expect(allowance.verdict('n.json', '', relationship)).toMatch(/n\.json: added, and not a remodelled unit/);
    expect(real.verdict('p.json', '', relationship.replace('33333333-3333-4333-8333-333333333333', end))).toBe(''); // a remodelled part end may be added
    expect(real.verdict('o.json', relationship.replace('33333333-3333-4333-8333-333333333333', owner), '')).toBe(''); // and a remodelled unit may change
  });

  it('is failable — the EDITED-ELEMENT arm: a changed unit of a NON-edited element is RED; only an edited element is exempt; ownership is derived by indentation', () => {
    const edited = '44444444-4444-4444-8444-444444444444';
    const other = '55555555-5555-4555-8555-555555555555';
    const unit = (uuid: string, body: string): string => `{\n  "model": {\n    "uuid": "${uuid}",\n    "name": "endType",\n    "body": [\n      "${body}"\n    ]\n  }\n}\n`;
    const judge = new StoreJudge().init(new PartsAllowance().init([]), new EditedElements().given([edited]));
    expect(judge.judge('e.json', unit(edited, 'return a;'), unit(edited, 'return b;'))).toEqual(['', 'edited']); // the edited element's unit may change
    const [reason, how] = judge.judge('o.json', unit(other, 'return a;'), unit(other, 'return b;'));
    expect(how).toBe('red'); // the seed: a NON-edited element changed
    expect(reason).toMatch(/o\.json: changed without the two allowed/);
    expect(new StoreJudge().init(new PartsAllowance().init([]), new EditedElements().given([])).judge('e.json', unit(edited, 'return a;'), unit(edited, 'return b;'))[1]).toBe('red'); // nothing edited -> RED
    const definition = [
      "      uuid: '66666666-6666-4666-8666-666666666666',",
      '      methods: [',
      '        new MethodModel().init({',
      "          uuid: '77777777-7777-4777-8777-777777777777',",
      "          name: 'endType',",
      '          parameters: [',
      '            new ParameterModel().init({',
      "              uuid: '88888888-8888-4888-8888-888888888888',",
      "              name: 'end',",
      '            }),',
      '          ],',
      '          body: [',
      "            'return 1;',",
      '          ],',
      '        }),',
      '        new RelationshipModel().init({',
      "          uuid: '99999999-9999-4999-8999-999999999999',",
      "          name: 'model',",
      "          type: '',",
      "          visibility: 'protected',",
      '        }),',
    ];
    const owners = new EditedElements();
    expect(owners.owners(definition, 12)).toEqual(['77777777-7777-4777-8777-777777777777']); // a body line -> its METHOD, not the parameter above it
    expect(owners.owners(definition, 19)).toEqual(['99999999-9999-4999-8999-999999999999']); // a real field edit -> its relationship
    expect(owners.owners(definition, 18)).toEqual([]); // an inserted DEFAULT key is the +type/visibility allowance, not an edit
    expect(owners.owners(definition, 16)).toEqual(['99999999-9999-4999-8999-999999999999', '66666666-6666-4666-8666-666666666666']); // a new element + its class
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
