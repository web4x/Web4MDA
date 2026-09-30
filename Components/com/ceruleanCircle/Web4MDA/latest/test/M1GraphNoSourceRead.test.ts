import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import { Source } from './Source.js';

/**
 * spec/mof-self.md AC4 — "MOF diagrams are generated from the MODEL, never from source" — proved BEHAVIOURALLY
 * (oopTester, spec-11 inc 4c round). The spelling denylist in M1Graph.test.ts (`/readFileSync|readdirSync|…/`) is
 * green by omission: `fs.promises.readFile(...)` and `fs['read' + 'FileSync'](...)` in the producer stayed GREEN.
 * Here a CHILD node process first LOADS the producer (module loading is not rendering), then TRAPS every fs read API
 * — sync, callback and promises, on the CJS module objects AND the ESM namespaces (`syncBuiltinESMExports`) — and
 * renders the package graph, the whole MOF and the M2AbstractClass chain. Any read during a render is recorded.
 */
class RenderReads {
  private root = '';
  constructor() {}
  init(root: string): this {
    this.root = root;
    return this;
  }
  /**
   * Runs the three renders in ONE trapped child. `seeds` are code snippets each executed INSIDE the trapped window
   * (failability), each with its own record — batched so the arm costs one process, not one per seed.
   */
  run(seeds: string[] = []): { seeded: Array<{ reads: string[]; error: string }>; reads: string[]; sizes: Record<string, number>; hashes: Record<string, string>; error: string } {
    const probe = `
      import fs from 'node:fs';
      import { createHash } from 'node:crypto';
      import { syncBuiltinESMExports } from 'node:module';
      import { pathToFileURL } from 'node:url';
      const root = process.argv[1];
      const { M1Graph } = await import(pathToFileURL(root + '/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts').href);
      const { M1Catalog } = await import(pathToFileURL(root + '/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts').href);
      await M1Catalog.load(); // spec 12 rule 5: the model sources load ONCE, before the traps — loading the model is not rendering
      const reads = [];
      const trap = (name) => function (...args) { reads.push(name + ' ' + String(args[0])); throw new Error('source read during render: ' + name); };
      const sync = ['readFileSync', 'readFile', 'readdirSync', 'readdir', 'openSync', 'open', 'createReadStream', 'readSync', 'read',
        'opendirSync', 'opendir', 'statSync', 'stat', 'lstatSync', 'lstat', 'existsSync', 'accessSync', 'access', 'readlinkSync',
        'readlink', 'realpathSync', 'readvSync', 'readv'];
      for (const n of sync) if (typeof fs[n] === 'function') fs[n] = trap('fs.' + n);
      for (const n of ['readFile', 'readdir', 'open', 'opendir', 'stat', 'lstat', 'access', 'readlink', 'realpath'])
        if (typeof fs.promises[n] === 'function') fs.promises[n] = trap('fs.promises.' + n);
      syncBuiltinESMExports();
      const seeded = [];
      for (const code of JSON.parse(process.argv[2])) {
        reads.length = 0;
        let seedError = '';
        try {
          await new (Object.getPrototypeOf(async () => undefined).constructor)('fs', code)(fs);
        } catch (e) {
          seedError = String(e && e.message).split('\\n')[0];
        }
        seeded.push({ reads: [...reads], error: seedError });
      }
      reads.length = 0;
      const sizes = {};
      const hashes = {};
      const keep = (name, text) => { sizes[name] = text.length; hashes[name] = createHash('sha1').update(text).digest('hex'); };
      let error = '';
      try {
        keep('graph', new M1Graph().init().fromModel(new M1Catalog().init()).toSource());
        keep('mof', M1Graph.mofOfWeb4MDA().toSource());
        keep('chain', M1Graph.m2AbstractClassChain().toSource());
      } catch (e) {
        error = String(e && e.message).split('\\n')[0];
      }
      console.log(JSON.stringify({ seeded, reads, sizes, hashes, error }));`;
    // TSX_DISABLE_CACHE: a temp-copy child's transpile cache is keyed by its throwaway path — never reusable, only pollution
    // (measured 2026-09-30: /tmp/tsx-0 held 389,608 entries; tsx's background expireDiskCache sweep of it stalled the child's
    // first awaited I/O — M1Catalog.load — by ~1.5 s per render child; with the cache off both trees measure ~2.4 s).
    const r = spawnSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', probe, this.root, JSON.stringify(seeds)], { encoding: 'utf8', env: { ...process.env, TSX_DISABLE_CACHE: '1' } });
    const line = r.stdout.split('\n').filter((l) => l.startsWith('{')).join('');
    if (line === '') throw new Error(`render probe produced no result: ${r.stderr}`);
    return JSON.parse(line) as { seeded: Array<{ reads: string[]; error: string }>; reads: string[]; sizes: Record<string, number>; hashes: Record<string, string>; error: string };
  }
}

describe('AC4 behavioural — the diagrams are rendered from the MODEL: NO file is read while rendering', () => {
  it('the package graph, the whole MOF and the M2AbstractClass chain render with EVERY fs read API trapped — zero reads', () => {
    const result = new RenderReads().init(process.cwd()).run();
    expect(result.error).toBe('');
    expect(result.reads).toEqual([]);
    for (const name of ['graph', 'mof', 'chain']) expect(result.sizes[name], `${name} rendered for real, not vacuously`).toBeGreaterThan(200);
  });

  it('is failable: a source read inside the render window is SEEN whatever its spelling or import path (seed -> RED)', () => {
    const seeds: Record<string, string> = {
      'fs.readFileSync': "fs.readFileSync('Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts', 'utf8')",
      "fs['read' + 'FileSync']": "fs['read' + 'FileSync']('Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts', 'utf8')",
      'fs.promises.readFile': "await fs.promises.readFile('Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts', 'utf8')",
      "import('node:fs')": "(await import('node:fs')).readFileSync('Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts', 'utf8')",
      "import('node:fs/promises')": "await (await import('node:fs/promises')).readFile('Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts', 'utf8')",
      'process.getBuiltinModule': "process.getBuiltinModule('node:fs').readFileSync('Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts', 'utf8')",
      'fs.createReadStream': "fs.createReadStream('Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts')",
      'fs.readdirSync': "fs.readdirSync('Components/com/ceruleanCircle/Web4MDA/MOF')",
    };
    const labels = [...Object.keys(seeds), 'control'];
    const result = new RenderReads().init(process.cwd()).run([...Object.values(seeds), 'void (6 * 7)']);
    expect(result.seeded).toHaveLength(labels.length);
    labels.forEach((label, i) => {
      const r = result.seeded[i];
      if (label === 'control') {
        expect(r?.reads, label).toEqual([]);
        expect(r?.error, label).toBe('');
      } else {
        expect(r?.reads.length, label).toBeGreaterThan(0);
        expect(r?.error, label).toMatch(/^source read during render: fs\./);
      }
    });
    expect(result.reads).toEqual([]); // and the renders after the seeds stay read-free
  });

  /**
   * The trap cannot see a read at MODULE LOAD (the producer is loaded before the trap). This arm closes that: the renders
   * are run from a TEMP COPY of src/ (never the served tree). A SOURCE-only change must leave them byte-identical — a
   * producer that read source at load time would change; a MODEL change must move them (the probe is live).
   */
  const copy = (mutate: (root: string) => void): Record<string, string> => {
    const root = mkdtempSync(`${tmpdir()}/web4mda-render-`);
    try {
      cpSync('Components', `${root}/Components`, { recursive: true });
      mutate(root);
      const result = new RenderReads().init(root).run();
      expect(result.error).toBe('');
      expect(result.reads).toEqual([]);
      return result.hashes;
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  };

  it('invariance: a SOURCE-only change (an edited MOF class declaration + a stray MOF file) leaves all three renders byte-identical', () => {
    const before = copy(() => undefined);
    const after = copy((root) => {
      const file = `${root}/Components/com/ceruleanCircle/Web4MDA/MOF/M3/M3Class/latest/src/ts/EAM/layer2/M3Class.ts`;
      const text = readFileSync(file, 'utf8');
      expect(text).toMatch(/^export class M3Class /m);
      writeFileSync(file, text.replace(/^export class M3Class /m, 'export class M3Class /* source-only edit */ ') + '\n// source-only tail\n');
      writeFileSync(`${root}/Components/com/ceruleanCircle/Web4MDA/MOF/M3/M3SourceOnly.ts`, 'export class M3SourceOnly {\n  constructor() {}\n}\n');
    });
    expect(after).toEqual(before);
  }, 12000); // budget: 2.5x the max measured under full load (4579 ms, 3 runs) - two child renders + a copy of src/

  it('differential: a MODEL change moves the render — the invariance probe is live, not blind', () => {
    const before = copy(() => undefined);
    const after = copy((root) => {
      const file = `${root}/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts`;
      const text = readFileSync(file, 'utf8');
      expect(text).toContain("target: 'M3Element'");
      writeFileSync(file, text.replace("target: 'M3Element'", "target: 'M3Method'"));
    });
    expect(after.mof).not.toBe(before.mof);
  }, 7500); // budget: 2.5x the max measured under full load (2834 ms, 3 runs) - two child renders + a copy of src/
});
