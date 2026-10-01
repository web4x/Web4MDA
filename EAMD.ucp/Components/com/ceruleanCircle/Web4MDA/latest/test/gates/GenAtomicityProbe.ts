import { Child } from '../Child.js';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { ScratchClone } from './ScratchClone.js';

/**
 * GenAtomicityProbe — oopTester's gate for spec/component-model.md AC2b (a): "every generated file is written with
 * writeAtomic — a reader never sees a half-written generated file". It runs the REAL `npm start` in a ScratchClone of the
 * committed HEAD and measures TWO independent ways:
 * 1. DETERMINISTIC — inode + mtime of EVERY generated file before vs after. A temp-file + rename write gives a NEW inode; an
 *    untouched file keeps its mtime. SAME inode + NEW mtime = rewritten IN PLACE = a reader could see a partial file.
 * 2. OBSERVED — while npm start runs, generated files are read in rotation and compared with the bytes before the run; any
 *    difference (empty, partial, absent) is counted.
 * GREEN = npm start exit 0, 0 in place, 0 mismatched reads, 0 drifted, 0 added. RED baseline, measured on ebdf7d6
 * before the fix: 535 of 535 rewritten in place, 9 mismatched reads.
 * Run: `node_modules/.bin/tsx test/gates/GenAtomicityProbe.ts [repo root]` — exit 0 GREEN, 1 RED.
 */
export class GenAtomicityProbe {
  private origin = '';

  constructor() {}

  init(origin: string): this {
    this.origin = origin;
    return this;
  }

  async run(): Promise<{ sha: string; exit: number; files: number; untouched: number; atomic: number; inPlace: string[]; drifted: string[]; added: string[]; reads: number; mismatched: string[]; green: boolean }> {
    const clone = new ScratchClone().init(this.origin);
    const root = clone.create('gen-atomicity');
    try {
      const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
      const files = walk(`${root}/gen`);
      const before = new Map(files.map((f) => [f, { ino: statSync(f).ino, mtimeMs: statSync(f).mtimeMs, bytes: readFileSync(f) }]));
      let reads = 0;
      let done = false;
      let i = 0;
      const mismatched = new Set<string>();
      const poll = (): void => {
        if (done) return;
        const f = files[i % files.length] ?? '';
        i += 1;
        reads += 1;
        try {
          if (!readFileSync(f).equals(before.get(f)?.bytes ?? Buffer.alloc(0))) mismatched.add(f);
        } catch {
          mismatched.add(f); // a moment of absence is a failed read too
        }
        setImmediate(poll);
      };
      const exit = await new Promise<number>((resolve) => {
        const child = Child.spawn('npm', ['start'], { cwd: root, stdio: 'ignore', env: { ...process.env, PATH: `/opt/node22/bin:${process.env['PATH'] ?? ''}` } });
        child.on('exit', (code) => {
          done = true;
          resolve(code ?? -1);
        });
        poll();
      });
      let untouched = 0;
      let atomic = 0;
      const inPlace: string[] = [];
      const drifted: string[] = [];
      for (const f of files) {
        const b = before.get(f);
        let s;
        try {
          s = statSync(f);
        } catch {
          drifted.push(`${f} (gone)`);
          continue;
        }
        if (b === undefined) continue;
        if (!readFileSync(f).equals(b.bytes)) drifted.push(f);
        if (s.ino !== b.ino) atomic += 1;
        else if (s.mtimeMs !== b.mtimeMs) inPlace.push(f);
        else untouched += 1;
      }
      const added = walk(`${root}/gen`).filter((f) => !before.has(f));
      const rel = (f: string): string => f.slice(root.length + 1);
      return {
        sha: clone.sha,
        exit,
        files: files.length,
        untouched,
        atomic,
        inPlace: inPlace.map(rel),
        drifted: drifted.map(rel),
        added: added.map(rel),
        reads,
        mismatched: [...mismatched].map(rel),
        green: exit === 0 && inPlace.length === 0 && mismatched.size === 0 && drifted.length === 0 && added.length === 0,
      };
    } finally {
      clone.drop();
    }
  }

  /** Entry point: runs only when this file is executed, never on import. */
  static async start(argv: readonly string[] = process.argv): Promise<void> {
    const main = argv[1];
    if (main === undefined || pathToFileURL(main).href !== import.meta.url) return;
    const r = await new GenAtomicityProbe().init(argv[2] ?? process.cwd()).run();
    console.log(`GenAtomicityProbe @ ${r.sha}: ${r.green ? 'GREEN' : 'RED'} | npm start exit=${r.exit} | gen files=${r.files} untouched=${r.untouched} atomic=${r.atomic} IN-PLACE=${r.inPlace.length} drifted=${r.drifted.length} added=${r.added.length} | poll reads=${r.reads} mismatched=${r.mismatched.length}`);
    for (const f of [...r.inPlace.slice(0, 3), ...r.mismatched.slice(0, 3), ...r.drifted.slice(0, 3), ...r.added.slice(0, 3)]) console.log(`  e.g. ${f}`);
    process.exitCode = r.green ? 0 : 1;
  }
}

void GenAtomicityProbe.start();
