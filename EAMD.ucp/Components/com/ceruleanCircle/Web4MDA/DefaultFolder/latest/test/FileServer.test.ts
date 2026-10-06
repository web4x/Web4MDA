import { dirname, relative } from 'node:path';
// vitest-solo: spawns npm/node/tsc/tsx child processes — a CPU contention source AND victim (oopTester timeout-class-c41c2a8)
import { Child } from '../../../latest/test/Child.js';
import type { ChildProcess } from '../../../latest/test/Child.js';
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync, realpathSync, readdirSync } from 'node:fs';
import { request } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BrowserFile } from '../../../DefaultFile/latest/src/ts/EAM/layer4/BrowserFile.js';
import { BrowserFolder } from '../../../DefaultFolder/latest/src/ts/EAM/layer4/BrowserFolder.js';
import { FileServer } from '../src/ts/EAM/layer2/FileServer.js';
import { NodeJSFolder } from '../../../DefaultFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';
import { NodeShell } from '../../../latest/src/ts/EAM/layer2/NodeShell.js';
import { Process } from '../../../latest/src/ts/EAM/layer3/Process.js';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';
import { Scratch } from '../../../latest/test/Scratch.js';

/** One raw HTTP exchange — raw so a test can send what a browser page or a rebinding attacker would (Host, Origin, type). */
class RawExchange {
  private port = 0;
  constructor() {}
  init(port: number): this {
    this.port = port;
    return this;
  }
  async post(body: string, headers: Record<string, string>): Promise<{ status: number; headers: Record<string, unknown>; body: string }> {
    return this.send('POST', body, headers);
  }
  async send(method: string, body: string, headers: Record<string, string>): Promise<{ status: number; headers: Record<string, unknown>; body: string }> {
    return new Promise((resolve, reject) => {
      const req = request({ host: '127.0.0.1', port: this.port, method, path: '/', headers }, (res) => {
        let text = '';
        res.setEncoding('utf8');
        res.on('data', (c: string) => (text += c));
        res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: text }));
      });
      req.on('error', reject);
      req.end(body);
    });
  }
  /** The headers a well-behaved same-origin client sends. */
  get good(): Record<string, string> {
    return { host: `127.0.0.1:${this.port}`, 'content-type': 'application/json' };
  }
}

/** The FileServer in a CHILD process (AC3: real HTTP across a process boundary), torn down completely afterwards. */
class ServerProcess {
  private child: ChildProcess | undefined = undefined;
  port = 0;
  address: { address?: string; family?: string } = {};
  constructor() {}
  async init(scratch: string): Promise<this> {
    const script = `${scratch}/serve.mts`;
    writeFileSync(
      script,
      `import { FileServer } from '${process.cwd()}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/DefaultFolder/latest/src/ts/EAM/layer2/FileServer.ts';\n` +
        'const server = await new FileServer().init().listen();\n' +
        'console.log(JSON.stringify({ port: server.port, address: server.address }));\n' +
        "process.on('SIGTERM', () => { void server.close().then(() => process.exit(0)); });\n",
    );
    const child = Child.spawn(process.execPath, ['--import', 'tsx', script], { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'inherit'] }); // the tsx LOADER, never the CLI: the CLI opens an IPC socket whose path libuv truncates past 108 bytes (H5x)
    this.child = child;
    const line = await new Promise<string>((resolve, reject) => {
      let out = '';
      child.stdout?.on('data', (c: Buffer) => {
        out += String(c);
        if (out.includes('\n')) resolve(out.split('\n')[0] ?? '');
      });
      child.on('exit', (code) => reject(new Error(`FileServer child exited early (${String(code)})`)));
    });
    const started = JSON.parse(line) as { port: number; address: { address?: string; family?: string } };
    this.port = started.port;
    this.address = started.address;
    return this;
  }
  /** Stops the child and WAITS for it to be gone — no listener outlives the test. */
  async drop(): Promise<boolean> {
    const child = this.child;
    if (child === undefined || child.exitCode !== null) return true;
    const gone = new Promise<boolean>((resolve) => child.on('exit', () => resolve(true)));
    child.kill('SIGTERM');
    return gone;
  }
}

describe('FileServer + BrowserFile/BrowserFolder — spec/component-model.md rule 3, AC3 (spec 12 inc 3)', () => {
  const server = new ServerProcess();
  // oopPO RULING (H2 option 1): OUTSIDE the jail (= this repo) is the repo's PARENT, derived in beforeAll, used READ-ONLY —
  // every link lives in the ONE scratch root, nothing is created in the parent, and its listing is proven unchanged.
  let outside = '';
  const fresh = (tag: string): string => `web4mda-fs-${tag}-${crypto.randomUUID()}.txt`; // names that cannot pre-exist
  let root = '';
  let scratchName = '';
  let scratch = '';
  let raw = new RawExchange();

  beforeAll(async () => {
    root = await new NodeShell().init().root();
    outside = dirname(root);
    scratch = realpathSync(new Scratch().at(import.meta.url).fixture('web4mda-fileserver')); // REAL path: the jail-relative path carries no symlink
    scratchName = relative(root, scratch);
    await server.init(scratch);
    raw = new RawExchange().init(server.port);
  }, 30000);

  afterAll(async () => {
    expect(await server.drop()).toBe(true);
    rmSync(scratch, { recursive: true, force: true });
  });

  it('every new class has the radical-OOP shape; BrowserFile/BrowserFolder are Processes (the layer-4 marker)', () => {
    for (const ctor of [FileServer, BrowserFile, BrowserFolder]) expect(new RadicalOopGate().init().check(ctor), ctor.name).toEqual([]);
    expect(BrowserFile.implements).toEqual([Process]);
    expect(BrowserFolder.implements).toEqual([Process]);
  });

  it('binds 127.0.0.1 ONLY — measured from the OS in the child process, not from a constant', () => {
    expect(server.port).toBeGreaterThan(0);
    expect(server.address.address).toBe('127.0.0.1');
    expect(server.address.family).toBe('IPv4');
  });

  it('a BrowserFile/BrowserFolder round trip EQUALS the NodeJS round trip (both directions, list included)', async () => {
    const browser = new BrowserFolder().init({ name: `http://127.0.0.1:${server.port}` }).folder(scratchName).folder('rt');
    const node = new NodeJSFolder().init({ name: root }).folder(scratchName).folder('rt');
    expect(await browser.exists()).toBe(false);
    await browser.create();
    expect(await node.exists()).toBe(true);
    await browser.file('a.txt').write('from the browser ✓');
    expect(await node.file('a.txt').read()).toBe('from the browser ✓');
    await node.file('b.txt').write('from node');
    expect(await browser.file('b.txt').read()).toBe('from node');
    await node.folder('sub').create();
    const b = (await browser.list()).map((u) => [u.name, u instanceof BrowserFolder ? 'folder' : 'file']);
    const n = (await node.list()).map((u) => [u.name, u instanceof NodeJSFolder ? 'folder' : 'file']);
    expect(b).toEqual(n);
    expect(b).toEqual([['a.txt', 'file'], ['b.txt', 'file'], ['sub', 'folder']]);
    expect((await browser.list()).every((u) => u instanceof BrowserFile || u instanceof BrowserFolder)).toBe(true);
    expect(await browser.file('a.txt').exists()).toBe(true);
    await browser.file('a.txt').remove();
    expect(await node.file('a.txt').exists()).toBe(false);
    await expect(browser.file('missing.txt').read()).rejects.toThrow(/FileServer 500/); // an fs error propagates, as NodeJSFile's does
    await browser.remove();
    expect(await node.exists()).toBe(false);
  });

  it('CONTROL: a well-formed write CHANGES the file — the side-effect probe below can see a change', async () => {
    const target = `${scratch}/control.txt`;
    writeFileSync(target, 'before');
    const r = await raw.post(JSON.stringify({ operation: 'file.write', path: `${scratchName}/control.txt`, content: 'after' }), raw.good);
    expect(r.status).toBe(200);
    expect(readFileSync(target, 'utf8')).toBe('after');
  });

  it("AC3 escapes: '..', an absolute path and a symlink leaving the root are each REFUSED — and nothing lands outside", async () => {
    const before = readdirSync(outside).sort(); // the no-write claim is MEASURED: the parent's listing, before…
    symlinkSync(outside, `${scratch}/link`);
    const attempts = [`${scratchName}/${'../'.repeat(scratchName.split('/').length + 1)}${fresh('dotdot')}`, `${outside}/${fresh('absolute')}`, `${scratchName}/link/${fresh('symlink')}`];
    for (const path of attempts) {
      const r = await raw.post(JSON.stringify({ operation: 'file.write', path, content: 'pwned' }), raw.good);
      expect(r.status, path).toBe(403);
      expect(JSON.parse(r.body).error, path).toMatch(/FileServer refused/);
    }
    const read = await raw.post(JSON.stringify({ operation: 'file.read', path: `${scratchName}/link/${fresh('read')}` }), raw.good);
    expect(read.status).toBe(403); // a READ through the link is refused too
    symlinkSync(outside, `${scratch}/filelink.txt`); // a FILE-level link to an EXISTING outside entry: only the final unit's confine catches it
    const viaFile = await raw.post(JSON.stringify({ operation: 'file.write', path: `${scratchName}/filelink.txt`, content: 'pwned' }), raw.good);
    expect(viaFile.status).toBe(403);
    const readViaFile = await raw.post(JSON.stringify({ operation: 'file.read', path: `${scratchName}/filelink.txt` }), raw.good);
    expect(readViaFile.status).toBe(403);
    expect(readdirSync(outside).sort(), '…and after: NOTHING appeared or vanished outside the jail').toEqual(before);
  });

  it('the link guard is FAILABLE, read-only (oopPO ruling condition d): with confine() seeded away the escape is no longer refused BY ITS NAMED reason; restored, it is', async () => {
    const before = readdirSync(outside).sort();
    if (!existsSync(`${scratch}/link`)) symlinkSync(outside, `${scratch}/link`);
    const request = { operation: 'file.read', path: `${scratchName}/link/${fresh('seed')}` }; // a READ of a name that cannot exist: nothing is ever written
    await expect(new FileServer().init().execute(request)).rejects.toThrow(/leaves the root through a link/); // GREEN: the named guard refuses
    const broken = new FileServer().init();
    Reflect.set(broken, 'confine', async () => {}); // the seed: the link guard removed
    await expect(broken.execute(request)).rejects.not.toThrow(/leaves the root through a link/); // RED for the arm: the named reason is gone
    expect(readdirSync(outside).sort()).toEqual(before);
  });

  it('AC3 hardening: text/plain, form-urlencoded, multipart, Origin null, a foreign Origin, a foreign Host and the localhost name are each REFUSED and leave the file UNCHANGED', async () => {
    const target = `${scratch}/guarded.txt`;
    writeFileSync(target, 'original');
    const write = JSON.stringify({ operation: 'file.write', path: `${scratchName}/guarded.txt`, content: 'pwned' });
    const hostile: Array<[string, Record<string, string>]> = [
      ['text/plain (no preflight)', { ...raw.good, 'content-type': 'text/plain' }],
      ['form-urlencoded (no preflight)', { ...raw.good, 'content-type': 'application/x-www-form-urlencoded' }],
      ['multipart (no preflight)', { ...raw.good, 'content-type': 'multipart/form-data; boundary=x' }],
      ['Origin null (sandboxed frame / file:)', { ...raw.good, origin: 'null' }],
      ['foreign Origin', { ...raw.good, origin: 'http://evil.example' }],
      ['foreign Host (DNS rebinding)', { ...raw.good, host: `evil.example:${server.port}` }],
      ['localhost name, not the literal', { ...raw.good, host: `localhost:${server.port}` }],
    ];
    for (const [label, headers] of hostile) {
      const r = await raw.post(write, headers);
      expect(r.status, label).toBe(403);
      expect(readFileSync(target, 'utf8'), label).toBe('original'); // the SIDE EFFECT is absent on disk, not only the status
    }
    const own = await raw.post(write, { ...raw.good, origin: `http://127.0.0.1:${server.port}` }); // its OWN origin is admitted
    expect(own.status).toBe(200);
    expect(readFileSync(target, 'utf8')).toBe('pwned');
  });

  it('AC3 hardening: an over-cap body is REFUSED and changes nothing; an operation outside the contract is refused', async () => {
    const target = `${scratch}/capped.txt`;
    writeFileSync(target, 'original');
    const cap = 16 * 1024 * 1024; // the SPEC's cap (rule 3 hardening), a literal — never read from the product under test
    const envelope = JSON.stringify({ operation: 'file.write', path: `${scratchName}/capped.txt`, content: '' });
    const huge = envelope.replace('"content":""', `"content":"${'x'.repeat(cap + 1 - envelope.length)}"`);
    expect(huge.length).toBe(cap + 1); // exactly one byte over the cap
    const r = await raw.post(huge, raw.good);
    expect(r.status).toBe(403);
    expect(JSON.parse(r.body).error).toMatch(/exceeds/);
    expect(readFileSync(target, 'utf8')).toBe('original');
    const exec = await raw.post(JSON.stringify({ operation: 'shell.exec', path: 'x' }), raw.good);
    expect(exec.status).toBe(403);
    expect(JSON.parse(exec.body).error).toMatch(/not in the file-unit contract/);
  }, 30000);

  it('AC3 hardening: a CORS preflight (OPTIONS) and every non-POST method are REFUSED BY THE METHOD GUARD (its reason, not a later guard\'s) and never answered with an allow header', async () => {
    // the REASON is asserted: with the method guard gone, the Origin / Content-Type guards would still answer 403 and
    // mask it (oopTester seed S11) — only "only POST" proves the method guard itself refused
    for (const origin of ['http://evil.example', `http://127.0.0.1:${server.port}`]) {
      const r = await raw.send('OPTIONS', '', { host: `127.0.0.1:${server.port}`, origin, 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type' });
      expect(r.status, origin).toBe(403);
      expect(JSON.parse(r.body).error, origin).toMatch(/only POST/);
      expect(Object.keys(r.headers).filter((h) => h.toLowerCase().startsWith('access-control-allow')), origin).toEqual([]);
    }
    for (const method of ['GET', 'PUT', 'DELETE']) {
      const r = await raw.send(method, '', raw.good); // otherwise GOOD headers; no body — the method guard refuses before reading one
      expect(r.status, method).toBe(403);
      expect(JSON.parse(r.body).error, method).toMatch(/only POST/);
    }
  });

  it('AC3 hardening: NO response carries an Access-Control-Allow-* header — refused, failed or served alike', async () => {
    const responses = [
      await raw.post(JSON.stringify({ operation: 'folder.exists', path: scratchName }), raw.good),
      await raw.post('{}', { ...raw.good, origin: 'http://evil.example' }),
      await raw.post('not json', raw.good),
      await raw.post(JSON.stringify({ operation: 'file.read', path: `${scratchName}/none.txt` }), raw.good),
    ];
    expect(responses.map((r) => r.status)).toEqual([200, 403, 500, 500]);
    for (const r of responses) expect(Object.keys(r.headers).filter((h) => h.toLowerCase().startsWith('access-control-allow'))).toEqual([]);
  });

  it('the refusals happen BEFORE any fs touch and are failable in-process: every escape shape is named', async () => {
    const fs = new FileServer().init();
    for (const bad of ['/etc/passwd', '..', 'a/../b', 'a/..', '..\\x', 'C:/x', 'a\0b']) expect(() => fs.names(bad), bad).toThrow(/FileServer refused/);
    expect(fs.names('a/./b/')).toEqual(['a', 'b']); // GREEN shape: a plain relative path passes
    expect(() => fs.admit('GET', { host: '127.0.0.1:0', 'content-type': 'application/json' })).toThrow(/only POST/);
    expect(() => fs.admit('POST', { host: '127.0.0.1:0', 'content-type': 'application/json; charset=utf-8' })).not.toThrow(); // port 0: not listening
    await expect(fs.execute({ operation: 'file.write', path: '../x', content: 'y' })).rejects.toThrow(/escapes the root/);
  });

  it('close() leaves no listener: an in-process server stops accepting', async () => {
    const fs = await new FileServer().init().listen();
    const port = fs.port;
    await fs.close();
    await expect(new RawExchange().init(port).post('{}', { host: `127.0.0.1:${port}`, 'content-type': 'application/json' })).rejects.toThrow(/ECONNREFUSED/);
  });
});
