// vitest-solo: spawns npm/node/tsc/tsx child processes — a CPU contention source AND victim (oopTester timeout-class-c41c2a8)
import { Child } from './Child.js';
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { ClassModel } from '../src/ts/EAM/layer3/ClassModel.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { NodeShell } from '../src/ts/EAM/layer2/NodeShell.js';
import { NodeShellModel } from '../src/ts/EAM/layer3/NodeShellModel.js';
import { Package } from '../../Package/latest/src/ts/EAM/layer2/Package.js';
import { RelationshipModel } from '../src/ts/EAM/layer3/RelationshipModel.js';
import { ModelUnit } from '../src/ts/EAM/layer3/ModelUnit.js';
import { UcpUnit } from '../src/ts/EAM/layer2/UcpUnit.js';
import { Unit } from '../src/ts/EAM/layer3/Unit.js';
import { Source } from './Source.js';
import { Scratch } from './Scratch.js';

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
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (new M1Catalog().isScratch(`${root}/${e.name}`) ? [] : this.files(`${root}/${e.name}`)) : e.name.endsWith('.ts') ? [`${root}/${e.name}`] : []));
  }
}

/** The link/copy CALL names the held gate forbids — ONE list: REACH is built from it, and so is the alias resolution (FsBindings). */
const LINK_CALLS = ['symlink', 'symlinkSync', 'link', 'linkSync', 'unlink', 'unlinkSync', 'readlink', 'readlinkSync', 'copy', 'copyTo', 'copyFile', 'copyFileSync', 'cp', 'cpSync'];
/** The T5.2/3/5 mechanisms increment 2 must NOT reach for: fs link APIs, a shell `ln`, a store/synchroniser type, a sync call. */
const REACH = new RegExp(`\\b(${LINK_CALLS.join('|')})\\s*\\(|\\b\\w*(Store|Synchroni[sz]er)\\b|\\b(sync|synchroni[sz]e)\\s*\\(`);
/**
 * F1 (oopTester finding, alias evasion): REACH matches a call by its NAME, so `import { symlinkSync as s } from 'node:fs'` +
 * `s(a, b)` carried no forbidden name and passed. FsBindings RESOLVES the bindings a file takes from node:fs (any spelling:
 * `fs`, `node:fs`, `/promises`) — named imports with `as`, destructuring of a dynamic `import()`, destructuring of a namespace
 * binding — and maps every LOCAL name to the fs API it is. A call through a local name whose API is a LINK_CALL is a reach.
 */
class FsBindings {
  private aliases = new Map<string, string>();
  constructor() {}
  init(text: string): this {
    const fs = String.raw`['"](?:node:)?fs(?:/promises)?['"]`;
    const pairs = (list: string, sep: RegExp): void => {
      for (const entry of list.split(',')) {
        const [api, local] = entry.trim().replace(/^type\s+/, '').split(sep).map((s) => s.trim());
        if (api !== undefined && api !== '' && LINK_CALLS.includes(api)) this.aliases.set(local === undefined || local === '' ? api : local, api);
      }
    };
    for (const m of text.matchAll(new RegExp(String.raw`import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*${fs}`, 'g'))) pairs(m[1] ?? '', /\s+as\s+/);
    for (const m of text.matchAll(new RegExp(String.raw`\{([^}]*)\}\s*=\s*(?:await\s+)?import\(\s*${fs}\s*\)`, 'g'))) pairs(m[1] ?? '', /\s*:\s*/);
    const namespaces = [
      ...[...text.matchAll(new RegExp(String.raw`import\s+(?:\*\s+as\s+)?(\w+)\s+from\s*${fs}`, 'g'))].map((m) => m[1] ?? ''),
      ...[...text.matchAll(new RegExp(String.raw`(\w+)\s*=\s*(?:await\s+)?import\(\s*${fs}\s*\)`, 'g'))].map((m) => m[1] ?? ''),
    ].filter((n) => n !== '');
    for (const ns of namespaces) for (const m of text.matchAll(new RegExp(String.raw`\{([^}]*)\}\s*=\s*${ns}\b`, 'g'))) pairs(m[1] ?? '', /\s*:\s*/);
    return this;
  }
  /** local name → fs API, ONLY where the local name differs from the API (an un-aliased call is REACH's by name). */
  renamed(): Map<string, string> {
    return new Map([...this.aliases].filter(([local, api]) => local !== api));
  }
}
/** A shell `ln`: spawned by name, or an `ln -s` command string — scanned with strings KEPT, comments removed. */
const SHELL_LN = /\b(spawn|exec)\w*\s*\(\s*['"`]ln['"`]|['"`]ln\s+-[sf]/;
const MEMBER_REACH = /link|store|sync|resolve|attach|addReference|removeReference/i;

const ref = (target: string, source = 'Folder:x'): RelationshipModel =>
  new RelationshipModel().init({ name: 'references', kind: 'references', source: source, target: target, multiplicity: '1', redefines: '' } as never);

describe('T5.4 · ed15542 · a unit tracks its references in its MODEL (oopTester)', () => {
  it('every concrete catalogued MODEL (derived: extends ModelUnit) holds references beside uuid — an own [] data field in its JSON', async () => {
    const d = new Derived().init();
    const models = d.concrete('ModelUnit');
    expect(models.length).toBeGreaterThan(10); // measured 16 at ed15542; the named members below pin the set
    expect(models.map((m) => m.name)).toEqual(expect.arrayContaining(['NodeShellModel', 'PackageModel', 'RelationshipModel', 'ClassModel']));
    for (const m of models) {
      const k = await d.load(m);
      const model = new k() as ModelUnit;
      expect(model, m.name).toBeInstanceOf(ModelUnit);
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

/**
 * spec 13 §4 ALLOWANCE (oopTester ruling, 2026-10-01): REACH stays; an EXACT allowance for member DECLARATIONS ONLY.
 * An allowed hit is a declaration of a listed member in its own class's file (held TS or a generated copy), and that
 * member's body must be EXACTLY the declared stub (ScenarioUnit / ScenarioIndex / NodeJSFile) or EXACTLY one
 * refuse(...) delegation (DefaultFile / BrowserFile). Every listed pair MUST hit; any other hit stays RED.
 */
const NEXT = 'implemented in the following spec iteration (spec/scenario.md)';
/** The four held ops of T5.2/3/5 — link / unlink / copy / sync — in their spec spellings (`copyTo` is the File/ScenarioUnit `copy`). */
const HELD = /^(link|unlink|copy|copyTo|sync)$/;
/**
 * F2 (oopPO, 2026-10-08): the held members are DERIVED from spec/scenario.md's class table, never a hand list. A row's
 * owner is its first backticked class; the ops cell names further owners (the `DefaultFile` contract: DefaultFile,
 * BrowserFile, NodeJSFile). Only members of the four held ops are taken — put/get/has/save/load/resolve are not ops here.
 */
class HeldRow {
  constructor() {}
  init(): this {
    return this;
  }
  allowed(spec: string = readFileSync('spec/scenario.md', 'utf8')): Record<string, string[]> {
    const out: Record<string, string[]> = {};
    for (const row of spec.split('\n').filter((l) => l.startsWith('| `'))) {
      const cells = row.split('|').map((c) => c.trim());
      const ops = cells[cells.length - 2] ?? '';
      const members = [...ops.matchAll(/`(\w+)(?:\([^)`]*\))?`/g)].map((m) => m[1] ?? '').filter((m) => HELD.test(m));
      if (members.length === 0) continue;
      const owners = [/^\| `(\w+)/.exec(row)?.[1] ?? '', ...[...ops.matchAll(/\b([A-Z]\w*File)\b/g)].map((m) => m[1] ?? '')];
      for (const m of members) out[m] = [...new Set([...(out[m] ?? []), ...owners])];
    }
    return out;
  }
}
const ALLOWED: Record<string, string[]> = new HeldRow().init().allowed();
const REFUSERS = ['DefaultFile', 'BrowserFile'];
/**
 * R7b (plan 2026-10-06 R7b, oopPO GO 2026-10-08): `NodeJSFile.link` is no longer a stub — it IS the scenario.md §4 relative
 * `ln -s`. Still EXACT: its body must be EXACTLY this one implementation (any other body stays RED), and link calls are
 * allowed ONLY on the lines of that body — nowhere else.
 */
/** R7b: the ONE link CALLER — the store linking a stored Model into type/ and (S4b projection b, oopPO R2) a part into its component's scenarios, both through the declared DefaultFile.link() — allowed only with EXACTLY this body (S3: it moved from putModel into storeModel, which stores parts first). */
const CALLERS: Record<string, string[]> = {
  'ScenarioIndex.storeModel': [
    'const ior = this.iorOf(unit);',
    'const model = { ...unit.toJSON() };',
    "for (const end of Object.keys(Reflect.get(unit.constructor, 'partEnds') ?? {})) {",
    'const members = Reflect.get(unit, end);',
    'if (!Array.isArray(members)) continue;',
    'const iors = [];',
    'for (const part of members) iors.push(await this.storeModel(part, ior, partLinks)); // parts FIRST: an owner never names an IOR that is not stored',
    'Reflect.set(model, end, iors);',
    '}',
    'await this.shardOf(unit.uuid).create();',
    'const file = this.fileOf(unit.uuid);',
    'const typePath = this.typePathOf(unit); // EVERY unit, class or part (S4 projection a) — the same derivation prune() keeps',
    'await this.typeFile(typePath).link(file.path);',
    "const partLink = partLinks.get(unit.uuid); // S4b projection (b): a PART also lives in its owning component's latest/model/scenarios",
    'if (partLink !== undefined) {',
    'const entry = this.partFile(partLink);',
    'try {',
    'await entry.link(file.path);',
    '} catch (refused) {',
    'if (!(await entry.isLink())) throw refused; // a regular file here is refused by name, never replaced',
    'await entry.remove(); // a STALE derived link is STORE OUTPUT (R1): replaced, never a source',
    'await entry.link(file.path);',
    '}',
    '}',
    'const links = partLink === undefined ? [typePath] : [typePath, partLink]; // a class: 1 link, a part: 2 (scenario.md)',
    'await file.write(JSON.stringify({ ior: ior, model: { ...model, links: links, copies: [] }, ownerIor: ownerIor }, null, 2)); // ruling D: the Model AS ITSELF; parts BY REFERENCE',
    'return ior;',
  ],
};
const IMPLEMENTED: Record<string, string[]> = {
  'NodeJSFile.link': [
    "const fs = await import('node:fs/promises');",
    "const paths = await import('node:path');",
    'const relative = paths.relative(paths.dirname(this.path), target); // RELATIVE: the link and its target move together',
    "let existing = '';",
    'try {',
    'existing = await fs.readlink(this.path);',
    '} catch (error) {',
    'if (!NodeJSFile.isMissing(error)) throw error;',
    '}',
    'if (existing === relative) return this; // idempotent: a second run changes nothing',
    "if (existing !== '') throw new Error(`NodeJSFile.link: '${this.path}' already links '${existing}' — refusing to relink it to '${relative}' (a name collision)`);",
    'await fs.mkdir(paths.dirname(this.path), { recursive: true });',
    'await fs.symlink(relative, this.path);',
    'return this;',
  ],
};

/** Every REACH hit of one file, each classified as an allowed declaration or a violation. */
class ReachScan {
  private code = new Code().init();
  constructor() {}
  init(): this {
    return this;
  }
  /** The class a file holds — file = class (`X.ts`, `X.class.ts`, `X.interface.ts`, `X.js`). */
  owner(file: string): string {
    return (file.split('/').pop() ?? '').replace(/(\.class|\.interface)?\.(ts|js)$/, '');
  }
  /** The trimmed, non-empty body lines of the member declared on `line` (to its closing brace at the same indent). */
  body(lines: string[], line: number): string[] {
    const indent = (/^\s*/.exec(lines[line] ?? '') ?? [''])[0];
    const out = [];
    for (let k = line + 1; k < lines.length && lines[k] !== `${indent}}`; k += 1) if ((lines[k] ?? '').trim() !== '') out.push((lines[k] ?? '').trim());
    return out;
  }
  expected(owner: string, member: string): string[] {
    const implemented = IMPLEMENTED[`${owner}.${member}`];
    if (implemented !== undefined) return implemented;
    return REFUSERS.includes(owner) ? [`return this.refuse('${member}');`] : [`// ${NEXT}`, `return new SpecIteration().init().fail('${owner}.${member}');`];
  }
  /** { allowed: 'Owner.member' per allowed declaration, violations: 'file: reason' }. */
  scan(file: string, text: string): { allowed: string[]; violations: string[] } {
    const allowed: string[] = [];
    const violations: string[] = [];
    // line-PRESERVING: block comments and template literals are blanked in place (Code.of collapses them, which shifts
    // line numbers and would read the wrong body); then the shared Code.of strips the rest on the same lines
    const blank = (c: string): string => c.replace(/[^\n]/g, ' ');
    const kept = text.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/`(?:\\[\s\S]|[^`\\])*`/g, (c) => `\`${blank(c.slice(1, -1))}\``);
    const stripped = this.code.of(kept).split('\n');
    const raw = text.split('\n');
    const owner = this.owner(file);
    const renamed = [...new FsBindings().init(text).renamed()].map(([local, api]) => ({ api, call: new RegExp(String.raw`(?<![\w.$])${local}\s*\(`), local }));
    const inside = new Set<number>(); // the lines of an IMPLEMENTED body that matched exactly — its own link calls are the implementation
    stripped.forEach((line, k) => {
      if (inside.has(k)) return;
      const caller = /^(\s+)(?:private\s+|protected\s+)?(?:async\s+)?(\w+)\s*\(/.exec(line);
      const exact = caller === null ? undefined : CALLERS[`${owner}.${caller[2]}`];
      if (caller !== null && exact !== undefined) {
        if (JSON.stringify(this.body(raw, k)) !== JSON.stringify(exact)) violations.push(`${file}: ${owner}.${caller[2]} body is not the declared R7b link caller`);
        else for (let j = k + 1; j < raw.length && raw[j] !== `${caller[1]}}`; j += 1) inside.add(j);
      }
      const global = new RegExp(REACH.source, 'g');
      for (const m of line.matchAll(global)) {
        const declared = new RegExp(`^\\s+(?:override\\s+)?(?:async\\s+)?(${Object.keys(ALLOWED).join('|')})\\s*\\(`).exec(line);
        const member = declared?.[1] ?? '';
        const listed = declared !== null && (ALLOWED[member] ?? []).includes(owner) && m.index === (declared?.[0].lastIndexOf(member) ?? -1); // the hit IS the declared name (not e.g. the 'sync' inside 'async')
        if (!listed) {
          violations.push(`${file}: ${m[0]}`);
          continue;
        }
        const body = this.body(raw, k);
        if (JSON.stringify(body) !== JSON.stringify(this.expected(owner, member))) violations.push(`${file}: ${owner}.${member} body is not the declared stub/refusal: ${JSON.stringify(body)}`);
        else {
          allowed.push(`${owner}.${member}`);
          const indent = (/^\s*/.exec(raw[k] ?? '') ?? [''])[0];
          if (IMPLEMENTED[`${owner}.${member}`] !== undefined) for (let j = k + 1; j < raw.length && raw[j] !== `${indent}}`; j += 1) inside.add(j);
        }
      }
      for (const r of renamed) if (r.call.test(line)) violations.push(`${file}: ${r.local}( = node:fs ${r.api} under another name (alias)`); // F1: resolved, never by name
    });
    const ln = SHELL_LN.exec(this.code.commentless(text));
    if (ln !== null) violations.push(`${file}: ${ln[0]}`);
    return { allowed, violations };
  }
}

describe('T5.2/3/5 HELD · ed15542 · properties ONLY: no store, no ln linking, no sync (oopTester)', () => {
  it('no src file (derived walk, comments + strings stripped) reaches for a link API, a shell ln, a store/synchroniser type or a sync call — EXCEPT the spec 13 §4 declarations (exact allowance, both ways)', () => {
    const code = new Code().init();
    const reach = new ReachScan().init();
    const files = code.files('EAMD.ucp/Components').filter((f) => !f.includes('/latest/test/'));
    expect(files.length).toBeGreaterThan(50);
    const scans = files.map((f) => reach.scan(f, readFileSync(f, 'utf8')));
    expect(scans.flatMap((x) => x.violations)).toEqual([]);
    const listed = Object.entries(ALLOWED).flatMap(([member, owners]) => owners.map((o) => `${o}.${member}`)).sort();
    expect([...new Set(scans.flatMap((x) => x.allowed))].sort()).toEqual(listed); // every listed pair HITS (no dead entry)
    expect([...new Set(Object.keys(ALLOWED).map((m) => m.replace(/To$/, '')))].sort(), 'F2: ALL FOUR held ops are covered').toEqual(['copy', 'link', 'sync', 'unlink']);
  });

  it('the spec 13 §4 allowance is failable: RED on a link/sync CALL in a body, a listed member doing real work, link in an UNLISTED class; GREEN on the declarations', () => {
    const reach = new ReachScan().init();
    const stub = (o: string, m: string): string => `export class ${o} {\n  async ${m}(_t: string): Promise<this> {\n    // ${NEXT}\n    return new SpecIteration().init().fail('${o}.${m}');\n  }\n}\n`;
    expect(reach.scan('x/ScenarioUnit.ts', stub('ScenarioUnit', 'link'))).toEqual({ allowed: ['ScenarioUnit.link'], violations: [] }); // GREEN
    const caller = (call: string): string => `export class ScenarioIndex {\n  private async storeModel(unit: Model, ownerIor: string): Promise<string> {\n    ${call}\n    return '';\n  }\n}\n`;
    expect(reach.scan('x/ScenarioIndex.ts', caller("await this.typeFile('x').link('y');")).violations.length, 'R7b: a storeModel that is not EXACTLY the declared caller').toBeGreaterThan(0); // RED
    expect(reach.scan('x/ScenarioIndex.ts', caller('return this;')).violations, 'and a body without a link call is still not the declared caller').toHaveLength(1); // RED, by name
    expect(reach.scan('x/DefaultFile.ts', "export class DefaultFile {\n  async link(_t: string): Promise<this> {\n    return this.refuse('link');\n  }\n}\n").allowed).toEqual(['DefaultFile.link']); // GREEN
    expect(reach.scan('x/ScenarioUnit.ts', "export class ScenarioUnit {\n  save(): void {\n    this.sync();\n  }\n}\n").violations).toHaveLength(1); // a CALL in a body
    expect(reach.scan('x/NodeJSFile.ts', "export class NodeJSFile {\n  async link(t: string): Promise<this> {\n    await fs.symlink(this.path, t);\n    return this;\n  }\n}\n").violations.length).toBeGreaterThan(0); // real work
    expect(reach.scan('x/Folder.ts', stub('Folder', 'link')).violations).toHaveLength(1); // an UNLISTED class
    expect(reach.scan('x/ScenarioIndex.ts', stub('ScenarioIndex', 'unlink'))).toEqual({ allowed: ['ScenarioIndex.unlink'], violations: [] }); // F2: unlink IS held — its stub is an allowed declaration
  });

  it('F2 — the held gate covers ALL FOUR ops (link/unlink/copy/sync), DERIVED from spec/scenario.md; seeding EACH declared op implemented REDs by its own name, and so does each op CALLED', () => {
    const reach = new ReachScan().init();
    const pairs = Object.entries(ALLOWED).flatMap(([m, owners]) => owners.map((o) => [o, m] as const));
    expect(pairs.length).toBeGreaterThan(0);
    for (const [o, m] of pairs) {
      const implemented = `export class ${o} {\n  async ${m}(t: string): Promise<this> {\n    await this.write(t);\n    return this;\n  }\n}\n`;
      const v = reach.scan(`x/${o}.ts`, implemented).violations;
      expect(v, `${o}.${m} implemented`).toEqual([`x/${o}.ts: ${o}.${m} body is not the declared stub/refusal: ${JSON.stringify(['await this.write(t);', 'return this;'])}`]);
      const call = `export class Folder {\n  async save(): Promise<this> {\n    await this.unit.${m}('x');\n    return this;\n  }\n}\n`;
      expect(reach.scan('x/Folder.ts', call).violations, `a ${m} CALL`).toEqual([`x/Folder.ts: ${m}(`]);
    }
  });

  it('F2 derivation is failable: dropping `copy` from the ScenarioIndex row of the spec drops ScenarioIndex.copy from the derived allowance (the live spec holds it)', () => {
    const spec = readFileSync('spec/scenario.md', 'utf8');
    const seeded = spec.replace('`unlink`, `copy`, `sync`, `unitFor(file)`', '`unlink`, `sync`, `unitFor(file)`');
    expect(seeded, 'the seed changed the spec text').not.toBe(spec);
    expect(new HeldRow().init().allowed(seeded)['copy'] ?? []).not.toContain('ScenarioIndex');
    expect(ALLOWED['copy'] ?? []).toContain('ScenarioIndex');
  });

  it('the Unit API surface (Unit, UcpUnit, ModelUnit, RelationshipModel prototypes) has `references` and NO link/store/sync/resolve/attach member', () => {
    const members = [Unit, UcpUnit, ModelUnit, RelationshipModel].flatMap((k) => Object.getOwnPropertyNames(k.prototype).map((n) => `${k.name}.${n}`));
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

  it('F1 — a node:fs link API under ANOTHER NAME is RESOLVED, never matched by name: each alias form REDs by its local name and API; a non-link alias stays GREEN', () => {
    const reach = new ReachScan().init();
    const inClass = (head: string, call: string): string => `${head}\nexport class Seeded {\n  make(): void {\n    ${call}\n  }\n}\n`;
    const forms: Array<[string, string, string]> = [
      ["import { symlinkSync as seedLink } from 'node:fs';", "seedLink('a', 'b');", 'seedLink( = node:fs symlinkSync'], // oopTester FSLINK (was GREEN)
      ["import { readFileSync, linkSync as hard } from 'fs';", "hard('a', 'b');", 'hard( = node:fs linkSync'],
      ["const { symlink: x } = await import('node:fs/promises');", "await x('a', 'b');", 'x( = node:fs symlink'], // oopTester DYNALIAS (was unmeasured)
      ["import * as nodeFs from 'node:fs';\nconst { cpSync: copyAll } = nodeFs;", "copyAll('a', 'b');", 'copyAll( = node:fs cpSync'],
    ];
    for (const [head, call, name] of forms) {
      const v = reach.scan('x/Seeded.ts', inClass(head, call)).violations;
      expect(v.filter((s) => s.includes(name)), `${head} + ${call}`).toEqual([`x/Seeded.ts: ${name} under another name (alias)`]);
    }
    expect(reach.scan('x/Seeded.ts', inClass("import { readFileSync as read } from 'node:fs';", "read('a');")).violations, 'a non-link alias is not a reach').toEqual([]);
    expect(reach.scan('x/Seeded.ts', inClass("import { symlinkSync as seedLink } from 'node:fs';", 'this.seedLink();')).violations, 'a MEMBER of the same name is not the binding').toEqual([]);
    expect([...new FsBindings().init("import { symlinkSync as a, linkSync } from 'node:fs';").renamed()]).toEqual([['a', 'symlinkSync']]); // the un-aliased one stays REACH's (by name)
  });
});

/**
 * R4 s0 — the HELD gate NARROWED (plan R4; spec/scenario.md "RELEASED 2026-10-07"): `ScenarioIndex.put/get/has` are
 * RELEASED and may carry bodies; every OTHER ScenarioIndex store member stays the honest stub. Both lists are DERIVED from
 * the ScenarioIndex row of spec/scenario.md (its "BODIES RELEASED" members and its "still stubs:" list) — never a hand list.
 */
class HeldStore {
  private spec = '';
  constructor() {}
  init(spec: string = readFileSync('spec/scenario.md', 'utf8')): this {
    this.spec = spec;
    return this;
  }
  private get row(): string {
    return this.spec.split('\n').find((l) => l.startsWith('| `ScenarioIndex extends DefaultFolder`')) ?? '';
  }
  get released(): string[] {
    const m = /\*\*([^*]*)— BODIES RELEASED/.exec(this.row);
    return [...(m?.[1] ?? '').matchAll(/`(\w+)`/g)].map((x) => x[1] ?? '');
  }
  get held(): string[] {
    const m = /still stubs:(.*)\|\s*$/.exec(this.row);
    return [...(m?.[1] ?? '').matchAll(/`(\w+)(?:\([^)]*\))?`/g)].map((x) => x[1] ?? '');
  }
  /** The held members of one ScenarioIndex source text whose body is NOT the exact honest stub. */
  offenders(text: string): string[] {
    const scan = new ReachScan().init();
    const lines = text.split('\n');
    return this.held.filter((member) => {
      const at = lines.findIndex((l) => new RegExp(`^\\s+(?:override\\s+)?(?:async\\s+)?${member}\\s*\\(`).test(l));
      return at < 0 || JSON.stringify(scan.body(lines, at)) !== JSON.stringify(scan.expected('ScenarioIndex', member));
    });
  }
}

describe('R4 s0 · HELD gate NARROWED — ScenarioIndex put/get/has released, every other store member still the honest stub', () => {
  const src = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ScenarioIndex/latest/src/ts/EAM/layer2/ScenarioIndex.ts';
  // FAIL-CLOSED (oopTester R4-END verify 106476d0, item 2): BOTH lists pinned by EQUALITY — a format-only edit of the spec row
  // (prefix, casing, backticks, spacing) must turn this RED, never silently drop a member from the held guard.
  const RELEASED = ['put', 'get', 'has'];
  const HELD = ['remove', 'list', 'link', 'unlink', 'copy', 'sync', 'unitFor'];
  it('the released and held member lists are DERIVED from spec/scenario.md and pinned by EQUALITY (fail-closed), disjoint', () => {
    const held = new HeldStore().init();
    expect(held.released).toEqual(RELEASED);
    expect(held.held).toEqual(HELD);
    expect(held.held.filter((m) => held.released.includes(m))).toEqual([]);
  });

  it('is fail-closed: every spec-FORMAT drift seed (H1 row prefix, H2 re-cased marker, H3 backticks dropped, H5 spacing) is RED; the intact spec is GREEN', () => {
    const spec = readFileSync('spec/scenario.md', 'utf8');
    const row = spec.split('\n').find((l) => l.startsWith('| `ScenarioIndex extends DefaultFolder`')) ?? '';
    expect(row).not.toBe(''); // the row of record exists
    const pinned = (text: string): boolean => {
      const h = new HeldStore().init(text);
      return JSON.stringify(h.released) === JSON.stringify(RELEASED) && JSON.stringify(h.held) === JSON.stringify(HELD);
    };
    expect(pinned(spec)).toBe(true); // GREEN: the intact spec
    const seeds: Record<string, [string, string]> = {
      H1: ['| `ScenarioIndex extends DefaultFolder`', '| ScenarioIndex extends DefaultFolder'],
      H2: ['BODIES RELEASED', 'Bodies Released'],
      H3: ['`remove`', 'remove'],
      H5: ['`unitFor(file)`', '`unitFor (file)`'],
    };
    for (const [name, [from, to]] of Object.entries(seeds)) {
      expect(row.includes(from), `${name}: the seed's target is in the row`).toBe(true);
      expect(pinned(spec.replace(row, row.replace(from, to))), `${name} must be RED`).toBe(false);
    }
  });

  it('every STILL-HELD ScenarioIndex member is exactly the honest stub (put/get/has are free to carry bodies)', () => {
    expect(new HeldStore().init().offenders(readFileSync(src, 'utf8'))).toEqual([]);
  });

  it('is failable: a seeded sync BODY is RED; a seeded put body is NOT (released)', () => {
    const held = new HeldStore().init();
    const text = readFileSync(src, 'utf8');
    const seeded = (m: string): string => {
      const out = text.replace(new RegExp(`(\\n\\s+(?:override\\s+)?async ${m}\\([^\\n]*\\{\\n)`), '$1    await this.write(unit);\n'); // a WORK line at the top of the member's body
      expect(out, m).not.toBe(text); // the seed landed
      return out;
    };
    expect(held.offenders(seeded('sync'))).toEqual(['sync']); // RED
    expect(held.offenders(seeded('put'))).toEqual([]); // released: a body is allowed
  });
});

describe('T5.4 · ed15542 · the TYPES refuse a push through the view (tsc seeds, failable both ways)', () => {
  it('tsc: model.references accepts an entry; unit.references.push is a type error', () => {
    const dir = new Scratch().at(import.meta.url).fixture('inc2-tsc');
    const root = process.cwd();
    try {
      writeFileSync(`${dir}/package.json`, '{ "type": "module" }');
      writeFileSync(
        `${dir}/tsconfig.json`,
        JSON.stringify({
          extends: `${root}/tsconfig.json`,
          compilerOptions: { rootDir: '/', noEmit: true, declaration: false, declarationMap: false, sourceMap: false, typeRoots: [`${root}/node_modules/@types`] },
          exclude: [], // the seed lives in the scratch tmp (…/latest/test/gen/tmp), which the inherited repo tsconfig excludes
          include: [`${dir}/*.ts`],
        }),
      );
      const head = [`import { NodeShell } from '${root}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer2/NodeShell.js';`, `import { NodeShellModel } from '${root}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/NodeShellModel.js';`, `import { RelationshipModel } from '${root}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/src/ts/EAM/layer3/RelationshipModel.js';`].join('\n');
      const programs: Record<string, string> = {
        control: `${head}\nnew NodeShellModel().references.push(new RelationshipModel());\nconst r = new NodeShell().init().references[0];\nexport const t: string | undefined = r?.target;\n`,
        'push through the view': `${head}\nnew NodeShell().init().references.push(new RelationshipModel());\n`,
        'edit an entry through the view (87a49ef: Readonly entries)': `${head}\nconst r = new NodeShell().init().references[0];\nif (r !== undefined) r.target = 'EDITED';\n`,
      };
      const result: Record<string, boolean> = {};
      for (const [label, code] of Object.entries(programs)) {
        writeFileSync(`${dir}/probe.ts`, code);
        try {
          Child.execFileSync(`${root}/node_modules/.bin/tsc`, ['-p', `${dir}/tsconfig.json`], { stdio: 'pipe' });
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
    const walk = (root: string): string[] => readdirSync(root, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (new M1Catalog().isScratch(`${root}/${e.name}`) ? [] : walk(`${root}/${e.name}`)) : [`${root}/${e.name}`]));
    const hits = walk('EAMD.ucp/Components').filter((f) => f.includes('/src/js/') && f.endsWith('/NodeShell.js')); // spec 12 rule 6 (a): generated JS lives in its component (<Owner>/latest/src/js)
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
