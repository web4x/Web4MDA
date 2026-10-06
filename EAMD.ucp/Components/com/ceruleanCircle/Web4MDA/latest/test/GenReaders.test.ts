import { Child } from './Child.js';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Web4MDA } from '../src/ts/EAM/layer2/Web4MDA.js';
import { Generated } from './Generated.js';
import { M1Catalog } from '../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
import { Scratch } from './Scratch.js';

/**
 * The trap every pipeline step runs under (spec 12 AC6: "nothing reads gen/ for what the components hold"). Judged at
 * RUNTIME by the code path, never by a string match: every fs READ (content or listing) whose RESOLVED path is under
 * `<cwd>/gen` is recorded, whatever its spelling (URL, file:, ./, ../); every MODULE LOAD of a gen/ file is recorded by a
 * module.register load hook. Writes pass. Metadata probes (stat/access/exists/realpath) read no content: counted, not
 * reported, and DISCLOSED as a count. The report is written at beforeExit, after the hook is drained.
 */
const TRAP = `
import fs from 'node:fs';
import nodePath from 'node:path';
import { register, syncBuiltinESMExports } from 'node:module';
import { MessageChannel } from 'node:worker_threads';
const gen = nodePath.resolve(process.cwd(), 'gen');
const pathOf = (p) => (p instanceof URL ? decodeURIComponent(p.pathname) : String(p).startsWith('file:') ? decodeURIComponent(new URL(String(p)).pathname) : String(p));
const under = (p) => { if (p === undefined || p === null || typeof p === 'number') return false; const abs = nodePath.resolve(pathOf(p)); return abs === gen || abs.startsWith(gen + '/'); };
const reads = [];
let probes = 0;
const isReadOpen = (flags) => flags === undefined || (typeof flags === 'string' ? flags.startsWith('r') && !flags.includes('+') : (flags & 3) === 0);
const wrap = (owner, name, kind, label) => {
  const orig = owner[name];
  if (typeof orig !== 'function') return;
  owner[name] = function (...a) {
    if (under(a[0])) {
      if (kind === 'read' || (kind === 'open' && isReadOpen(a[1]))) reads.push(label + name + ' ' + nodePath.relative(process.cwd(), nodePath.resolve(pathOf(a[0]))));
      else if (kind === 'probe') probes++;
    }
    return orig.apply(this, a);
  };
};
for (const n of ['readFileSync', 'readFile', 'readdirSync', 'readdir', 'createReadStream', 'opendirSync', 'opendir']) wrap(fs, n, 'read', 'fs.');
for (const n of ['statSync', 'stat', 'lstatSync', 'lstat', 'existsSync', 'exists', 'accessSync', 'access', 'realpathSync', 'realpath']) wrap(fs, n, 'probe', 'fs.');
for (const n of ['open', 'openSync']) wrap(fs, n, 'open', 'fs.');
for (const n of ['readFile', 'readdir', 'opendir']) wrap(fs.promises, n, 'read', 'fs.promises.');
for (const n of ['stat', 'lstat', 'access', 'realpath']) wrap(fs.promises, n, 'probe', 'fs.promises.');
wrap(fs.promises, 'open', 'open', 'fs.promises.');
syncBuiltinESMExports();
const HOOK = "let port; export async function initialize(d) { port = d.port; port.on('message', () => port.postMessage({ flushed: true })); } export async function load(url, context, next) { port.postMessage({ url }); return next(url, context); }";
const { port1, port2 } = new MessageChannel();
const loads = [];
let flushed = () => {};
port1.on('message', (m) => { if (m.flushed) flushed(); else if (String(m.url).startsWith('file:') && under(m.url)) loads.push(nodePath.relative(process.cwd(), pathOf(m.url))); });
port1.unref();
register('data:text/javascript,' + encodeURIComponent(HOOK), { data: { port: port2 }, transferList: [port2] });
let reported = false;
process.on('beforeExit', async () => {
  if (reported) return;
  reported = true;
  port1.ref();
  await new Promise((resolve) => { flushed = resolve; port1.postMessage('flush'); });
  port1.close();
  fs.writeFileSync(process.env.GEN_READS_REPORT, JSON.stringify({ reads, loads, probes }));
});
`;

/** Every file below a directory (the scratch's produced gen/ — the test's own tree, not the repo's). */
/** What the pipeline GENERATES (spec 12 rule 6 a) — derived from the generator, never a directory list. */
const GENERATOR = new M1Catalog().init();

class Walk {
  constructor() {}
  files(root: string): string[] {
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (new M1Catalog().isScratch(`${root}/${e.name}`) ? [] : this.files(`${root}/${e.name}`)) : [`${root}/${e.name}`]));
  }
}

/** One trapped run of a module (a pipeline step or a seed) in a scratch tree: its exit status and what it read of gen/. */
class TrappedRun {
  private root = '';
  private trap = '';
  constructor() {}
  init(root: string, trap: string): this {
    this.root = root;
    this.trap = trap;
    return this;
  }
  run(file: string): { status: number | null; reads: string[]; loads: string[]; probes: number; stderr: string } {
    const report = `${this.root}/.gen-reads-${Date.now()}-${Math.random().toString(36).slice(2)}.json`;
    const r = Child.spawnSync(
      process.execPath,
      ['--import', pathToFileURL(`${this.root}/node_modules/tsx/dist/loader.mjs`).href, '--import', pathToFileURL(this.trap).href, file],
      { cwd: this.root, encoding: 'utf8', env: { ...process.env, GEN_READS_REPORT: report } },
    );
    let found = { reads: ['NO REPORT — the trap did not run to beforeExit'], loads: [] as string[], probes: 0 };
    try {
      found = JSON.parse(readFileSync(report, 'utf8')) as typeof found;
    } catch {
      // keep the NO REPORT marker: a harness that did not run can never pass
    }
    return { status: r.status, ...found, stderr: r.stderr.split('\n').slice(0, 3).join(' | ') };
  }
}

/** Budget of the seeded arm: 8 short children, measured 1.6s unloaded; sized ~7x for full-suite load (the derived budget rule). */
const EIGHT_SEEDS_MS = 11000;

describe('spec 12 AC6 · nothing reads gen/ (runtime, per pipeline step) — and the held TypeScript is never mirrored into it', () => {
  // a scratch WITHOUT gen/: the steps must build everything from the components alone
  const root = new Scratch().at(import.meta.url).fixture('web4mda-ac6');
  const trap = `${root}/.trap.mjs`;
  const steps = new Web4MDA().init().steps; // DERIVED: exactly what `npm start` runs
  const results: Array<{ step: string; status: number | null; reads: string[]; loads: string[]; probes: number; stderr: string }> = [];
  beforeAll(() => {
    for (const f of ['package.json', 'tsconfig.json']) cpSync(f, `${root}/${f}`);
    for (const d of ['EAMD.ucp/Components', 'scripts']) new Scratch().copy(d, `${root}/${d}`);
    // spec 12 rule 6 (a): the HOME languages are generated INTO EAMD.ucp/Components/ — drop every generated file from the copy, so the
    // steps must rebuild them from the held sources alone (otherwise the copy would carry the answer in)
    for (const f of new Walk().files(`${root}/EAMD.ucp/Components`)) if (GENERATOR.isGenerated(f)) rmSync(f);
    symlinkSync(`${process.cwd()}/node_modules`, `${root}/node_modules`);
    writeFileSync(trap, TRAP);
    const run = new TrappedRun().init(root, trap);
    for (const step of steps) results.push({ step, ...run.run(step) });
  }, 600000);
  afterAll(() => rmSync(root, { recursive: true, force: true }));

  it('G-A: EVERY pipeline step runs green reading NOTHING under gen/ — no fs read or listing, no module load (writes pass; metadata probes counted, disclosed)', () => {
    expect(steps.length).toBeGreaterThan(0);
    for (const r of results) {
      expect(r.status, `${r.step} exited 0 (${r.stderr})`).toBe(0);
      expect(r.reads, `${r.step}: fs reads under gen/`).toEqual([]);
      expect(r.loads, `${r.step}: module loads under gen/`).toEqual([]);
    }
    const produced = existsSync(`${root}/gen`) ? new Walk().files(`${root}/gen`) : [];
    const home = new Walk().files(`${root}/EAMD.ucp/Components`).filter((f) => GENERATOR.isGenerated(f)); // rebuilt: the copy held none (beforeAll)
    expect(produced, 'gen/ is retired: no step writes anything under it (spec 12 inc 6 C4)').toEqual([]);
    expect(home.length, 'the steps really rebuilt EVERY generated language in the components from the held sources alone (non-vacuous)').toBeGreaterThan(400);
    console.log(`AC6 G-A disclosure: metadata probes under gen/ per step (not content reads): ${results.map((r) => `${r.step.split('/').pop()}=${r.probes}`).join(', ')}`);
  });

  it('G-A is failable: a seeded READ of gen/ (every read shape) and a seeded IMPORT from gen/ are REPORTED; a write and a metadata probe are not; the control is clean (seed -> RED)', () => {
    // gen/ is retired (spec 12 inc 6 C4): nothing lives there, so the seed PUTS the file its reads target (a write passes the trap)
    mkdirSync(`${root}/gen`, { recursive: true });
    writeFileSync(`${root}/gen/ac6-read-seed.puml`, '@startuml\n@enduml\n');
    const js = 'gen/ac6-read-seed.puml';
    const seeds: Record<string, string> = {
      readFileSync: `import fs from 'node:fs'; fs.readFileSync(${JSON.stringify(js)}, 'utf8');`,
      'readFileSync ../ spelling': `import fs from 'node:fs'; fs.readFileSync('./scripts/../' + ${JSON.stringify(js)}, 'utf8');`,
      'fs.promises.readdir': `const p = await import('node:fs/promises'); await p.readdir('gen');`,
      openSync: `import fs from 'node:fs'; fs.closeSync(fs.openSync(${JSON.stringify(js)}, 'r'));`,
      'import()': `import fs from 'node:fs'; fs.writeFileSync('gen/ac6-import-seed.mjs', 'export const x = 1;'); await import(new URL('gen/ac6-import-seed.mjs', 'file://' + process.cwd() + '/').href);`, // no JS lives in gen/ any more: the seed writes one (writes pass), then LOADS it
      'write (passes)': `import fs from 'node:fs'; fs.writeFileSync('gen/ac6-write-seed.txt', 'x');`,
      'probe (passes)': `import fs from 'node:fs'; fs.existsSync('gen/ac6-read-seed.puml');`,
      control: 'void (6 * 7);',
    };
    const run = new TrappedRun().init(root, trap);
    const out: Record<string, { status: number | null; reads: string[]; loads: string[]; probes: number }> = {};
    for (const [label, code] of Object.entries(seeds)) {
      const file = `${root}/.seed-${label.replace(/\W+/g, '-')}.mjs`;
      writeFileSync(file, code);
      out[label] = run.run(file);
    }
    expect(out['readFileSync']?.reads).toEqual([`fs.readFileSync ${js}`]);
    expect(out['readFileSync ../ spelling']?.reads).toEqual([`fs.readFileSync ${js}`]);
    expect(out['fs.promises.readdir']?.reads).toEqual(['fs.promises.readdir gen']);
    expect(out['openSync']?.reads).toEqual([`fs.openSync ${js}`]);
    expect(out['import()']?.loads).toContain('gen/ac6-import-seed.mjs');
    for (const label of ['write (passes)', 'probe (passes)', 'control']) {
      expect(out[label]?.status, label).toBe(0);
      expect([out[label]?.reads, out[label]?.loads], label).toEqual([[], []]);
    }
    expect(out['probe (passes)']?.probes, 'a probe is counted, not reported').toBeGreaterThan(0);
  }, EIGHT_SEEDS_MS);

  it('static: the Generated helper has NO default root — every reader of generated output names the tree it reads (seed -> RED)', () => {
    expect(Generated.prototype.init.length, 'init(root) with no default: arity 1').toBe(1);
    class Defaulted {
      init(_root = 'gen'): this {
        return this;
      }
    }
    expect(Defaulted.prototype.init.length, 'the seed: a default root drops the arity to 0').toBe(0);
  });
});
