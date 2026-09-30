import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { ClassModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { NodeShell } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/NodeShell.js';
import { NodeShellModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/NodeShellModel.js';
import { Package } from '../Components/com/ceruleanCircle/Web4MDA/Package/latest/src/ts/EAM/layer2/Package.js';
import { RelationshipModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/RelationshipModel.js';
import { TypedModel } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/TypedModel.js';
import { UcpUnit } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/UcpUnit.js';
import { Unit } from '../Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/Unit.js';
import { Source } from './Source.js';

/**
 * spec/ucp.md T5.4 + plan Increment 2 (2026-09-30-tree-treenode-unit.md) — oopTester gate at ed15542.
 * A unit TRACKS its references in its MODEL; `Unit` exposes them read-only; entries are RelationshipModel kind
 * `references`; properties ONLY — no store, no `ln` linking, no sync (T5.2/3/5 HELD). Scan lists are DERIVED
 * (catalog + placedModel, src walk). FINDINGS (skipped visibly, NOT in the green count): kind is not enforced; the
 * view is frozen one level deep only.
 */
class Derived {
  private models: ClassModel[] = [];
  constructor() {}
  init(): this {
    const catalog = new M1Catalog().init();
    this.models = [...catalog.classes(), catalog.placedModel()];
    return this;
  }
  /** Superclass names of `m`, nearest first, walked through the catalog (generic arguments stripped). */
  chain(m: ClassModel): string[] {
    const byName = new Map(this.models.map((c) => [c.name, c]));
    const out: string[] = [];
    let s = m.superclass.replace(/<.*/, '');
    while (s !== '') {
      out.push(s);
      s = (byName.get(s)?.superclass ?? '').replace(/<.*/, '');
    }
    return out;
  }
  concrete(ancestor: string): ClassModel[] {
    return this.models.filter((m) => !m.isAbstract && !m.isInterface && this.chain(m).includes(ancestor));
  }
  async load(m: ClassModel): Promise<new () => unknown> {
    const url = pathToFileURL(`${process.cwd()}/${new Source().init().of(m.name)}`).href;
    return ((await import(/* @vite-ignore */ url)) as Record<string, new () => unknown>)[m.name] as new () => unknown;
  }
}

/** Source text with comments and string/template literals removed — a scan sees CODE, not the doc saying "no ln". */
class Code {
  constructor() {}
  init(): this {
    return this;
  }
  /** Comments removed, strings KEPT — a shell `ln` lives inside a string argument. */
  commentless(text: string): string {
    return text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1 ');
  }
  of(text: string): string {
    return this.commentless(text)
      .replace(/`(?:\\[\s\S]|[^`\\])*`/g, '``')
      .replace(/'(?:\\.|[^'\\\n])*'/g, "''")
      .replace(/"(?:\\.|[^"\\\n])*"/g, '""');
  }
  files(root: string): string[] {
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? this.files(`${root}/${e.name}`) : e.name.endsWith('.ts') ? [`${root}/${e.name}`] : []));
  }
}

/** The T5.2/3/5 mechanisms increment 2 must NOT reach for: fs link APIs, a shell `ln`, a store/synchroniser type, a sync call. */
const REACH = /\b(symlink|symlinkSync|link|linkSync|readlink|readlinkSync)\s*\(|\b\w*(Store|Synchroni[sz]er)\b|\b(sync|synchroni[sz]e)\s*\(/;
/** A shell `ln`: spawned by name, or an `ln -s` command string — scanned with strings KEPT, comments removed. */
const SHELL_LN = /\b(spawn|exec)\w*\s*\(\s*['"`]ln['"`]|['"`]ln\s+-[sf]/;
const MEMBER_REACH = /link|store|sync|resolve|attach|addReference|removeReference/i;

const ref = (target: string, source = 'Folder:x'): RelationshipModel =>
  new RelationshipModel().init({ name: 'references', kind: 'references', source: source, target: target, multiplicity: '1', redefines: '' } as never);

describe('T5.4 · ed15542 · a unit tracks its references in its MODEL (oopTester)', () => {
  it('every concrete catalogued MODEL (derived: extends TypedModel) holds references beside uuid — an own [] data field in its JSON', async () => {
    const d = new Derived().init();
    const models = d.concrete('TypedModel');
    expect(models.length).toBeGreaterThan(10); // measured 16 at ed15542; the named members below pin the set
    expect(models.map((m) => m.name)).toEqual(expect.arrayContaining(['NodeShellModel', 'PackageModel', 'RelationshipModel', 'ClassModel']));
    for (const m of models) {
      const k = await d.load(m);
      const model = new k() as TypedModel;
      expect(model, m.name).toBeInstanceOf(TypedModel);
      expect(Object.keys(model), m.name).toEqual(expect.arrayContaining(['uuid', 'references']));
      expect(model.references, m.name).toEqual([]);
      expect(Object.keys(model.toJSON() as object), m.name).toContain('references');
    }
  });

  it('every concrete catalogued UNIT (derived, the placed M1Catalog included) exposes a FROZEN, NON-LIVE view; a push throws and changes nothing', async () => {
    const d = new Derived().init();
    const units = d.concrete('UcpUnit');
    const names: string[] = [];
    for (const m of units) {
      const k = await d.load(m);
      const unit = (new k() as UcpUnit).init();
      const model = Reflect.get(unit, 'model') as { references?: RelationshipModel[] };
      expect(unit.references, m.name).toEqual([]);
      expect(Object.isFrozen(unit.references), m.name).toBe(true);
      expect(unit.references, m.name).not.toBe(model.references);
      expect(() => (unit.references as RelationshipModel[]).push(ref(unit.uuid)), m.name).toThrow(TypeError);
      expect(model.references ?? [], m.name).toEqual([]);
      names.push(m.name);
    }
    expect(names.length).toBeGreaterThan(20);
    expect(names).toEqual(expect.arrayContaining(['M1Catalog', 'NodeShell', 'Package']));
  });

  it('the view READS the model: what the model tracks is exactly what the unit exposes (a leaf unit and a component)', () => {
    for (const first of [new NodeShell().init(), new Package().init({ name: 'P' })] as UcpUnit[]) {
      const a = ref(first.uuid, 'Folder:a');
      const b = ref(first.uuid, 'Folder:b');
      // the ONE path (oopPO ruling on finding b): tracking data enters through init() — a push into the model's list throws
      const model = Reflect.get(first, 'model') as { references: RelationshipModel[] };
      expect(() => model.references.push(a)).toThrow(TypeError);
      expect(() => Object.assign(model, { references: [a, b] })).toThrow(TypeError); // … nor a reassignment by the holder (87a49ef finding) …
      const fresh = new (model.constructor as new () => { init(json: object): object; toJSON(): object })().init({ ...(model as unknown as { toJSON(): object }).toJSON(), references: [a, b] });
      const unit = new (first.constructor as new () => UcpUnit & { init(m: object): UcpUnit })().init(fresh); // … but init() with a model
      expect(unit.references).toEqual([a, b]); // what the model tracks, by value …
      expect(unit.references[0]).not.toBe(a); // … as FROZEN SNAPSHOTS, never the caller's objects
      expect(unit.references.every((r) => r.kind === 'references' && r.target === first.uuid)).toBe(true);
    }
    const born = new NodeShell().init({ references: [ref('t')] } as never);
    expect(born.references.map((r) => r.source)).toEqual(['Folder:x']);
  });

  it('round trip (the repo contract, spec/model-json.md): init(m.toJSON()) rebuilds references as RelationshipModel; a unit rebuilt from its model keeps uuid + references', () => {
    const m = new NodeShellModel().init({ references: [ref('T', 'Folder:a'), ref('T', 'Folder:b')] } as never);
    const again = new NodeShellModel().init(m.toJSON() as never);
    expect(again.references).toHaveLength(2);
    expect(again.references.every((r) => r instanceof RelationshipModel)).toBe(true);
    expect(again.references.map((r) => [r.kind, r.source, r.target])).toEqual([['references', 'Folder:a', 'T'], ['references', 'Folder:b', 'T']]);
    const unit = new NodeShell().init(m);
    const rebuilt = new NodeShell().init(new NodeShellModel().init(Reflect.get(unit, 'model') as never));
    expect(rebuilt.uuid).toBe(unit.uuid);
    expect(rebuilt.references.map((r) => r.source)).toEqual(['Folder:a', 'Folder:b']);
    const wire = JSON.parse(JSON.stringify(m)) as { references: Array<{ kind: string; source: string }> };
    expect(wire.references.map((r) => [r.kind, r.source])).toEqual([['references', 'Folder:a'], ['references', 'Folder:b']]); // the DATA crosses the wire
  });

  it('is failable: the predicates go RED on a lossy JSON (references dropped) and on a live view', () => {
    const m = new NodeShellModel().init({ references: [ref('T')] } as never);
    const lossy = { ...(m.toJSON() as object) } as Record<string, unknown>;
    delete lossy['references'];
    expect(new NodeShellModel().init(lossy as never).references).not.toEqual(m.references);
    const live: RelationshipModel[] = [];
    expect(Object.isFrozen(live)).toBe(false);
  });

  it('FINDING T5.4 kind (oopTester, measured on ed15542) — FIXED: an entry of kind `contains` is REFUSED at the one entry path (throws; nothing tracked, nothing exposed); a `references` entry is accepted', () => {
    const wrong = new RelationshipModel().init({ name: 'references', kind: 'contains', source: 'S', target: 'T', multiplicity: '1', redefines: '' } as never);
    expect(() => new NodeShell().init({ references: [wrong] } as never)).toThrow(/kind 'references' only/); // a narrowed set REFUSES (never accepts-and-exposes)
    const unit = new NodeShell().init({ references: [ref('T')] } as never);
    expect(unit.references.every((r) => r.kind === 'references')).toBe(true);
  });

  it('FINDING T5.4 read-only (oopTester, measured on ed15542) — FIXED: entries are FROZEN SNAPSHOTS; was: the view is frozen ONE level deep — `unit.references[0].target = …` does not throw and REWRITES the tracked reference in the model. Owner: oopExpert (frozen entries or copies). Flip when fixed.', () => {
    const unit = new NodeShell().init({ references: [ref('T')] } as never);
    const entry = unit.references[0] as { target: string };
    expect(() => {
      entry.target = 'EDITED';
    }).toThrow(TypeError);
    expect((Reflect.get(unit, 'model') as { references: RelationshipModel[] }).references[0]?.target).toBe('T');
  });
});

describe('T5.4 · 87a49ef re-gate · the model FIELD is a second entry path (oopTester finding)', () => {
  it('FINDING T5.4 one-entry-path (oopTester, measured on 87a49ef) — FIXED: once a unit tracks a model, an outside holder cannot reassign its references (non-writable at tracking time: the assignment THROWS); the unit exposes only kind references', () => {
    const wrong = new RelationshipModel().init({ name: 'references', kind: 'contains', source: 'S', target: 'T', multiplicity: '1', redefines: '' } as never);
    const m = new NodeShellModel();
    const unit = new NodeShell().init(m);
    expect(() => {
      m.references = [wrong];
    }).toThrow(TypeError);
    expect(unit.references.every((r) => r.kind === 'references')).toBe(true);
    expect(unit.references).toEqual([]);
  });
});

describe('T5.2/3/5 HELD · ed15542 · properties ONLY: no store, no ln linking, no sync (oopTester)', () => {
  it('no src file (derived walk, comments + strings stripped) reaches for a link API, a shell ln, a store/synchroniser type or a sync call', () => {
    const code = new Code().init();
    const files = code.files('Components');
    expect(files.length).toBeGreaterThan(50);
    const hits = files.flatMap((f) => {
      const text = readFileSync(f, 'utf8');
      const m = REACH.exec(code.of(text)) ?? SHELL_LN.exec(code.commentless(text));
      return m === null ? [] : [`${f}: ${m[0]}`];
    });
    expect(hits).toEqual([]);
  });

  it('the Unit API surface (Unit, UcpUnit, TypedModel, RelationshipModel prototypes) has `references` and NO link/store/sync/resolve/attach member', () => {
    const members = [Unit, UcpUnit, TypedModel, RelationshipModel].flatMap((k) => Object.getOwnPropertyNames(k.prototype).map((n) => `${k.name}.${n}`));
    expect(members).toContain('UcpUnit.references'); // the concrete view (Unit's getter is ABSTRACT: no runtime member)
    const catalog = new M1Catalog().init();
    const unitModel = catalog.classes().find((m) => m.name === 'Unit');
    expect(unitModel?.methods.filter((x) => x.name === 'references').map((x) => [x.isGetter, x.isAbstract, x.returnType])).toEqual([[true, true, 'readonly Readonly<RelationshipModel>[]']]); // entries read-only too (oopPO ruling on finding b)
    expect(members.filter((n) => MEMBER_REACH.test(n.split('.')[1] ?? ''))).toEqual([]);
    expect((unitModel?.methods ?? []).map((x) => x.name).filter((n) => MEMBER_REACH.test(n))).toEqual([]);
  });

  it('is failable: both scans go RED on a seeded link call, a Store type, a sync call and a linkTo member — and NOT on the doc sentence', () => {
    const code = new Code().init();
    expect(REACH.test(code.of("import { symlinkSync } from 'node:fs';\nsymlinkSync(a, b);"))).toBe(true);
    expect(REACH.test(code.of('export class UnitStore {}'))).toBe(true);
    expect(REACH.test(code.of('this.sync();'))).toBe(true);
    expect(SHELL_LN.test(code.commentless("spawnSync('ln', ['-s', a, b]);"))).toBe(true);
    expect(SHELL_LN.test(code.commentless('run(`ln -s a b`);'))).toBe(true);
    const doc = '/** no store, no `ln` linking, no sync (T5.2/3/5 HELD) */\nconst x = 1;';
    expect(REACH.test(code.of(doc)) || SHELL_LN.test(code.commentless(doc))).toBe(false); // the doc SENTENCE is not a mechanism
    expect(REACH.test(code.of('writeFileSync(p, t); renameSync(a, b);'))).toBe(false);
    expect(MEMBER_REACH.test('linkTo')).toBe(true);
  });
});

describe('T5.4 · ed15542 · the TYPES refuse a push through the view (tsc seeds, failable both ways)', () => {
  it('tsc: model.references accepts an entry; unit.references.push is a type error', () => {
    const dir = mkdtempSync(`${tmpdir()}/inc2-tsc-`);
    const root = process.cwd();
    try {
      writeFileSync(`${dir}/package.json`, '{ "type": "module" }');
      writeFileSync(
        `${dir}/tsconfig.json`,
        JSON.stringify({
          extends: `${root}/tsconfig.json`,
          compilerOptions: { rootDir: '/', noEmit: true, declaration: false, declarationMap: false, sourceMap: false, typeRoots: [`${root}/node_modules/@types`] },
          include: [`${dir}/*.ts`],
        }),
      );
      const head = [`import { NodeShell } from '${root}/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/NodeShell.js';`, `import { NodeShellModel } from '${root}/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/NodeShellModel.js';`, `import { RelationshipModel } from '${root}/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/RelationshipModel.js';`].join('\n');
      const programs: Record<string, string> = {
        control: `${head}\nnew NodeShellModel().references.push(new RelationshipModel());\nconst r = new NodeShell().init().references[0];\nexport const t: string | undefined = r?.target;\n`,
        'push through the view': `${head}\nnew NodeShell().init().references.push(new RelationshipModel());\n`,
        'edit an entry through the view (87a49ef: Readonly entries)': `${head}\nconst r = new NodeShell().init().references[0];\nif (r !== undefined) r.target = 'EDITED';\n`,
      };
      const result: Record<string, boolean> = {};
      for (const [label, code] of Object.entries(programs)) {
        writeFileSync(`${dir}/probe.ts`, code);
        try {
          execFileSync(`${root}/node_modules/.bin/tsc`, ['-p', `${dir}/tsconfig.json`], { stdio: 'pipe' });
          result[label] = true;
        } catch {
          result[label] = false;
        }
      }
      expect(result).toEqual({ control: true, 'push through the view': false, 'edit an entry through the view (87a49ef: Readonly entries)': false });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});

describe('T5.4 · ed15542 · the GENERATED JS executes it (oopTester)', () => {
  it('generated NodeShell (layout js): references [] by default, frozen, non-live; tracks what its model holds', async () => {
    const walk = (root: string): string[] => readdirSync(root, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${root}/${e.name}`) : [`${root}/${e.name}`]));
    const hits = walk('gen').filter((f) => f.includes('/src/js/') && f.endsWith('/NodeShell.js'));
    expect(hits).toHaveLength(1);
    const G = ((await import(pathToFileURL(`${process.cwd()}/${hits[0] ?? ''}`).href)) as Record<string, new () => { init(): { references: unknown[] } }>)['NodeShell'];
    if (G === undefined) throw new Error('generated NodeShell not exported');
    const unit = new G().init();
    expect(unit.references).toEqual([]);
    expect(Object.isFrozen(unit.references)).toBe(true);
    expect(() => unit.references.push({})).toThrow(TypeError);
    const model = Reflect.get(unit, 'model') as { references: unknown[] };
    const entry = { kind: 'references', source: 'Folder:js', target: 'T' };
    expect(() => model.references.push(entry)).toThrow(TypeError); // the ONE path: not a push into the model's list …
    const born = new (G as unknown as new () => { init(json: object): { references: ReadonlyArray<{ kind: string; source: string; target: string }> } })().init({ references: [entry] }); // … but init()
    expect(born.references.map((r) => [r.kind, r.source, r.target])).toEqual([['references', 'Folder:js', 'T']]);
    expect(born.references).not.toBe((Reflect.get(born, 'model') as { references: unknown[] }).references);
    // 9475602 in the GENERATED code too (oopTester re-gate: a writable seed in gen UcpUnit.js turned NOTHING red before this)
    const held = Reflect.get(born, 'model') as { references: unknown[] };
    expect(() => {
      held.references = [];
    }).toThrow(TypeError);
    expect(Object.getOwnPropertyDescriptor(held, 'references')).toMatchObject({ writable: false, enumerable: true, configurable: true });
    expect(born.references).toHaveLength(1);
  });
});
