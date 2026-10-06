// test-subject: M1Catalog — H5m-3 rev 3: subject by ASSERTIONS
import { Child } from '../../../../../latest/test/Child.js';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { M1Catalog } from '../src/ts/EAM/layer2/M1Catalog.js';
import { Scratch } from '../../../../../latest/test/Scratch.js';

/**
 * spec/mof-self.md AC2 — "the generated MOF JS executes under PLAIN node" (oopTester, spec-11 inc-3 dispatch 2).
 * The REAL pipeline, not an in-process import: a child `node` (process.execPath — the engine node under `npm test`,
 * no tsx, no vitest loader) imports EVERY committed MOF module in its component, constructs every exported class with
 * `new X()` and calls `init()` on it. The expected population is DERIVED from src/MOF on disk, never a count.
 */
class PlainNodeMof {
  private root = '';
  constructor() {}
  init(root: string): this {
    this.root = root;
    return this;
  }
  /**
   * The probe runs in a separate plain-node process; it prints ONE JSON line. It finds each named class's JS BY NAME
   * anywhere under a src/js folder in gen — never by an assumed folder (M3Element is laid out at the component root, the
   * other MOF units under MOF/<level>/<Name>/: an assumed '/MOF/' path silently missed it).
   */
  run(names: string[], abstracts: string[] = []): { files: string[]; ok: string[]; fail: string[] } {
    const probe = `
      import { readdirSync } from 'node:fs';
      import { pathToFileURL } from 'node:url';
      const files = [];
      const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = d + '/' + e.name;
        if (e.isDirectory()) { if (!p.endsWith(${JSON.stringify(`/latest/${new M1Catalog().scratchFolder}`)})) walk(p); } else if (p.includes('/src/js/') && p.endsWith('.js') && wanted.has(p.split('/').pop().slice(0, -3))) files.push(p); } };
      const wanted = new Set(JSON.parse(process.argv[2]));
      const abstracts = new Set(JSON.parse(process.argv[3]));
      walk(process.argv[1] + '/EAMD.ucp/Components'); // spec 12 rule 6 (a): the generated MOF js lives in its component
      const ok = []; const fail = [];
      for (const f of files.sort()) {
        const name = f.split('/').pop().replace(/\\.js$/, '');
        try {
          const m = await import(pathToFileURL(f).href);
          const cs = Object.values(m).filter((v) => typeof v === 'function' && v.prototype !== undefined);
          if (cs.length === 0) throw new Error('no exported class');
          for (const C of cs) { const o = new C(); if (typeof o.init === 'function' && !abstracts.has(C.name)) o.init(); } // an abstract class (declared in the MODEL; JS erases it) is constructed, never init()ed: a unit without a model cannot init (spec/ucp.md U)
          ok.push(name);
        } catch (e) { fail.push(name + ': ' + String(e && e.message).split('\\n')[0]); }
      }
      console.log(JSON.stringify({ files: files.map((f) => f.split('/').pop().replace(/\\.js$/, '')), ok, fail }));`;
    // RUNTIME BACKSTOP (oopPO, AC8 round 3): string-to-code THROWS on the executed surface whatever the spelling — the
    // static NO-DYNAMIC-CODE gate is an allowlist over src; this flag closes what any static proof leaves open here.
    const r = Child.spawnSync(process.execPath, ['--disallow-code-generation-from-strings', '--input-type=module', '-e', probe, this.root, JSON.stringify(names), JSON.stringify(abstracts)], { encoding: 'utf8' });
    const line = r.stdout.split('\n').filter((l) => l.startsWith('{')).join('');
    if (line === '') throw new Error(`plain-node probe produced no result: ${r.stderr}`);
    return JSON.parse(line) as { files: string[]; ok: string[]; fail: string[] };
  }
}

/** What the pipeline GENERATES (spec 12 rule 6 a) — never a class source. */
const GENERATOR = new M1Catalog().init();

/** Every class file under src/MOF — the population the generated MOF JS must cover (ground truth, not a count). */
const mofOnDisk = (): string[] => {
  const out: string[] = [];
  const walk = (d: string): void => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (e.name !== 'model' && !new M1Catalog().isScratch(`${d}/${e.name}`)) walk(`${d}/${e.name}`); // spec 12 rule 4: a component's model/ holds model sources, not classes
      } else if (e.name.endsWith('.ts') && !e.name.endsWith('.test.ts') && !GENERATOR.isGenerated(`${d}/`)) out.push(e.name.replace(/\.ts$/, '')); // generated thinglish.ts is output
    }
  };
  walk('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF');
  return out.sort();
};

describe('AC2 — generated MOF JS executes under PLAIN node (spec/mof-self.md)', () => {
  it('every src/MOF class has committed JS in its component, and ALL of it imports, constructs and init()s under a plain-node child process', () => {
    const expected = mofOnDisk();
    expect(expected.length).toBeGreaterThan(20); // non-empty: the whole MOF, M1 + M2 + M3
    const abstracts = new M1Catalog().init().classes().filter((c) => c.isAbstract).map((c) => c.name); // DERIVED from the model
    expect(abstracts).toContain('M3Element');
    const result = new PlainNodeMof().init(process.cwd()).run(expected, abstracts);
    expect(result.files.sort()).toEqual(expected); // coverage: every MOF class (incl. the placed M1Catalog) has exactly ONE JS file
    expect(result.fail).toEqual([]);
    expect(result.ok.sort()).toEqual(expected);
  });

  it('is failable: a MOF module that throws under plain node is SEEN and named (seed -> RED)', () => {
    const root = new Scratch().at(import.meta.url).fixture('web4mda-mofnode');
    try {
      const dir = `${root}/EAMD.ucp/Components/x/MOF/M9/Broken/latest/src/js/EAM/layer2`;
      mkdirSync(dir, { recursive: true });
      writeFileSync(`${dir}/Broken.js`, 'export class Broken {\n  constructor() {}\n  init() {\n    return notDefinedAnywhere(this);\n  }\n}\n');
      writeFileSync(`${dir}/Fine.js`, 'export class Fine {\n  constructor() {}\n  init() {\n    return this;\n  }\n}\n');
      const result = new PlainNodeMof().init(root).run(['Broken', 'Fine']);
      expect(result.ok).toEqual(['Fine']);
      expect(result.fail).toHaveLength(1);
      expect(result.fail[0]).toMatch(/^Broken: notDefinedAnywhere is not defined$/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('RUNTIME BACKSTOP is failable: string-to-code in an executed MOF module THROWS under the plain-node gate, whatever the spelling (seed -> RED); plain code runs', () => {
    const root = new Scratch().at(import.meta.url).fixture('web4mda-mofnode');
    try {
      const dir = `${root}/EAMD.ucp/Components/x/MOF/M9/Evil/latest/src/js/EAM/layer2`;
      mkdirSync(dir, { recursive: true });
      const shapes: Record<string, string> = {
        EvilEval: "globalThis['ev' + 'al']('1 + 1')",
        EvilFunction: "new Function('return 1')()",
        EvilArrow: "(() => {}).constructor('return 1')()",
        EvilAsync: "Object.getPrototypeOf(async function () {}).constructor('return 1')",
      };
      for (const [name, code] of Object.entries(shapes)) writeFileSync(`${dir}/${name}.js`, `export class ${name} {\n  constructor() {}\n  init() {\n    ${code};\n    return this;\n  }\n}\n`);
      writeFileSync(`${dir}/Fine.js`, 'export class Fine {\n  constructor() {}\n  init() {\n    return this;\n  }\n}\n');
      const result = new PlainNodeMof().init(root).run([...Object.keys(shapes), 'Fine']);
      expect(result.ok).toEqual(['Fine']);
      expect(result.fail.map((f) => f.split(':')[0]).sort()).toEqual(Object.keys(shapes).sort());
      for (const f of result.fail) expect(f, 'the FLAG refused it — not some other error').toMatch(/Code generation from strings disallowed/);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
