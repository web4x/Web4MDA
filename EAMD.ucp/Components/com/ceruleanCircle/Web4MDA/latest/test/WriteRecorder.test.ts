import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Child } from './Child.js';
import { Scratch } from './Scratch.js';

/**
 * The INSTRUMENT of plan 2026-10-06 H4 (a), proven on its own before any verdict is read from it (oopTester): a node
 * child loaded with gates/WriteRecorder.cjs through NODE_OPTIONS (--require: every node version) must COUNT a write inside its root, LOG and REFUSE a
 * write outside it — in sync, callback and promise form — and the refused files must not exist afterwards. The
 * "outside" here is a folder inside this repo's scratch (a root one level down, and a FENCE): no write is ever aimed
 * outside the repository. The BOOT line proves the channel is alive.
 */
class RecorderRun {
  private dir = '';
  constructor() {}

  init(): this {
    this.dir = new Scratch().at(import.meta.url).fixture('h4a-recorder');
    for (const d of ['root', 'outside', 'root/fence']) mkdirSync(`${this.dir}/${d}`, { recursive: true });
    return this;
  }

  get root(): string {
    return this.dir;
  }

  /** Runs `body` (an async ES-module script with `fs` and `dir` in scope) in a recorded node child; answers the log lines. */
  run(body: string, node: string = process.execPath): { lines: string[]; out: string } {
    const recorder = fileURLToPath(new URL('./gates/WriteRecorder.cjs', import.meta.url));
    const log = `${this.dir}/write.log`;
    writeFileSync(log, '');
    const script = `import fs from 'node:fs'; const dir = ${JSON.stringify(this.dir)}; const tryIt = async (f) => { try { await f(); return 'done'; } catch (e) { return e.code; } }; ${body}`;
    const r = Child.spawnSync(node, ['--input-type=module', '-e', script], {
      encoding: 'utf8',
      env: Child.env({ ...process.env, NODE_OPTIONS: `--require ${recorder}`, WEB4MDA_WRITE_LOG: log, WEB4MDA_WRITE_ROOT: `${this.dir}/root`, WEB4MDA_WRITE_FENCE: `${this.dir}/root/fence` }),
    });
    return { lines: readFileSync(log, 'utf8').split('\n').filter((l) => l !== ''), out: `${r.stdout}${r.stderr}` };
  }

  drop(): void {
    rmSync(this.dir, { recursive: true, force: true });
  }
}

describe('WriteRecorder — the no-escape instrument (plan 2026-10-06 H4 a), proven before it is trusted', () => {
  const rec = new RecorderRun();
  beforeAll(() => rec.init());
  afterAll(() => rec.drop());

  it('channel alive: the child BOOTs the recorder and counts a write INSIDE its root', () => {
    const { lines, out } = rec.run(`fs.writeFileSync(dir + '/root/inside.txt', 'x'); console.log('ok');`);
    expect(out).toContain('ok');
    expect(lines.filter((l) => l.startsWith('BOOT\t'))).toHaveLength(1);
    expect(lines.filter((l) => l.startsWith('ESCAPE\t'))).toEqual([]);
    expect(lines.find((l) => l.startsWith('INSIDE\t'))?.split('\t')[2]).toBe('1');
    expect(existsSync(`${rec.root}/root/inside.txt`)).toBe(true);
  });

  it('ANY node version (oopPO ruling): an OLD node child loaded through --require BOOTs with its version, counts inside, logs + refuses outside', (ctx) => {
    const old = '/usr/bin/node';
    const version = existsSync(old) ? (Child.spawnSync(old, ['-p', 'process.version'], { encoding: 'utf8' }).stdout ?? '').trim() : '';
    if (!/^v(1[2-9]|2[01])\./.test(version)) {
      console.log(`SKIPPED VISIBLY: no pre-22 system node at ${old} (found '${version}') — the old-node arm cannot be measured on this host`);
      ctx.skip();
    }
    const { lines, out } = rec.run(
      `fs.writeFileSync(dir + '/root/old-inside.txt', 'x'); const o = await tryIt(() => fs.writeFileSync(dir + '/outside/old.txt', 'x')); console.log('OLD ' + process.version + ' ' + o);`,
      old,
    );
    expect(out).toContain(`OLD ${version} EACCES`);
    expect(lines.filter((l) => l.startsWith('BOOT\t')).map((l) => l.split('\t')[3])).toEqual([version]); // recorded, and named by version
    expect(lines.find((l) => l.startsWith('INSIDE\t'))?.split('\t')[2]).toBe('1');
    expect(lines.filter((l) => l.startsWith('ESCAPE\t')).map((l) => l.split('\t')[2])).toEqual(['writeFileSync']);
    expect(existsSync(`${rec.root}/outside/old.txt`)).toBe(false);
    // WHY --require: the same old node handed the recorder through --import does not run at all (exit 9) — it would
    // crash the process a test or a customer starts instead of recording it.
    const recorder = fileURLToPath(new URL('./gates/WriteRecorder.cjs', import.meta.url));
    const viaImport = Child.spawnSync(old, ['-e', '1'], { encoding: 'utf8', env: Child.env({ ...process.env, NODE_OPTIONS: `--import ${recorder}` }) });
    expect(viaImport.status).toBe(9);
  });

  it('failable: a write OUTSIDE the root is logged as ESCAPE and refused — sync, callback, promise, stream; nothing lands', () => {
    const { lines, out } = rec.run(`
      const r = [];
      r.push(await tryIt(() => fs.writeFileSync(dir + '/outside/a.txt', 'x')));
      r.push(await tryIt(() => new Promise((ok, no) => fs.writeFile(dir + '/outside/b.txt', 'x', (e) => (e ? no(e) : ok())))));
      r.push(await tryIt(() => fs.promises.writeFile(dir + '/outside/c.txt', 'x')));
      r.push(await tryIt(() => fs.mkdtempSync(dir + '/outside/d-')));
      r.push(await tryIt(() => fs.createWriteStream(dir + '/outside/e.txt')));
      console.log('RESULTS ' + r.join(','));`);
    expect(out).toContain('RESULTS EACCES,EACCES,EACCES,EACCES,EACCES');
    const escapes = lines.filter((l) => l.startsWith('ESCAPE\t')).map((l) => l.split('\t')[2]);
    expect(escapes).toEqual(['writeFileSync', 'writeFile', 'writeFile', 'mkdtempSync', 'createWriteStream']);
    for (const f of ['a.txt', 'b.txt', 'c.txt', 'e.txt']) expect(existsSync(`${rec.root}/outside/${f}`), f).toBe(false);
  });

  it('failable: the FENCE inside the root counts as outside (the probe seed target); a read is never a write', () => {
    const { lines, out } = rec.run(`
      const fenced = await tryIt(() => fs.writeFileSync(dir + '/root/fence/f.txt', 'x'));
      const read = await tryIt(() => fs.readFileSync(dir + '/write.log', 'utf8'));
      const ro = await tryIt(() => fs.closeSync(fs.openSync(dir + '/write.log', 'r')));
      console.log('FENCE ' + fenced + ' READ ' + read + ' RO ' + ro);`);
    expect(out).toContain('FENCE EACCES READ done RO done');
    expect(lines.filter((l) => l.startsWith('ESCAPE\t')).map((l) => l.split('\t')[3] ?? '')).toEqual([`${realpathSync(rec.root)}/root/fence/f.txt`]); // logged symlink-resolved
    expect(existsSync(`${rec.root}/root/fence/f.txt`)).toBe(false);
  });

  it('inert without its environment: no log, no root -> the child is untouched (a normal run never carries it)', () => {
    const recorder = fileURLToPath(new URL('./gates/WriteRecorder.cjs', import.meta.url));
    const r = Child.spawnSync(process.execPath, ['--input-type=module', '-e', `import fs from 'node:fs'; fs.writeFileSync(${JSON.stringify(`${rec.root}/outside/inert.txt`)}, 'x'); console.log('wrote');`], {
      encoding: 'utf8',
      env: Child.env({ ...process.env, NODE_OPTIONS: `--require ${recorder}`, WEB4MDA_WRITE_LOG: '', WEB4MDA_WRITE_ROOT: '' }),
    });
    expect(r.stdout).toContain('wrote');
    expect(existsSync(`${rec.root}/outside/inert.txt`)).toBe(true);
  });
});
