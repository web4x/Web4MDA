// test-subject: BrowserFolder — every assertion is FileServer / BrowserFolder behaviour (jail, loopback bind, CORS, Host) — oopPO W5a ruling 5
import { M1Catalog } from '../../../MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js';
// vitest-solo: spawns npm/node/tsc/tsx child processes — a CPU contention source AND victim (oopTester timeout-class-c41c2a8)
import { Child } from '../../../latest/test/Child.js';
import type { ChildProcess } from '../../../latest/test/Child.js';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync, realpathSync } from 'node:fs';
import { request } from 'node:http';
import { networkInterfaces } from 'node:os';
import { dirname, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BrowserFolder } from '../src/ts/EAM/layer4/BrowserFolder.js';
import { Source } from '../../../latest/test/Source.js';
import { Scratch } from '../../../latest/test/Scratch.js';

/**
 * oopTester — the independent AC3 gate of spec/component-model.md (spec 12 inc 3) at 82eb001: the FileServer over
 * REAL HTTP in a CHILD process, run twice — from src (tsx) and from the GENERATED JS (plain node), the prod surface.
 * Every refusal asserts its NAMED reason AND that the file on disk is unchanged (a CONTROL arm proves the probe sees
 * a change), so each guard fails on its own even where another guard would still refuse. Oracles never come from
 * the product: the body cap is a literal, the disk is read with node:fs, the CORS scan covers EVERY response.
 */

/** A folder unit as both BrowserFolder variants expose it. */
interface FolderUnit {
  folder(name: string): FolderUnit;
  file(name: string): { write(text: string): Promise<unknown>; read(): Promise<string>; exists(): Promise<boolean>; remove(): Promise<unknown> };
  create(): Promise<unknown>;
  exists(): Promise<boolean>;
  list(): Promise<Array<{ name: string }>>;
  remove(): Promise<unknown>;
}
type FolderKind = new () => { init(model: { name: string }): FolderUnit };

/** The ONE generated JS file of a class under a `/src/js/` folder — the generated surface, found, not assumed. */
class Generated {
  constructor() {}
  init(): this {
    return this;
  }
  private walk(root: string): string[] {
    return readdirSync(root, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (new M1Catalog().isScratch(`${root}/${e.name}`) ? [] : this.walk(`${root}/${e.name}`)) : [`${root}/${e.name}`]));
  }
  file(name: string): string {
    const hits = this.walk('EAMD.ucp/Components').filter((f) => f.includes('/src/js/') && f.endsWith(`/${name}.js`)); // spec 12 rule 6 (a): generated JS lives in its component (<Owner>/latest/src/js)
    if (hits.length !== 1) throw new Error(`generated ${name}.js: expected exactly one under /src/js/, found ${hits.length}`);
    return `${process.cwd()}/${hits[0] ?? ''}`;
  }
}

/** One raw HTTP exchange with every header chosen by the test, each on its OWN connection (agent: false — no keep-alive
 * reuse of a socket the server closed); it KEEPS every response for the CORS scan. */
class Wire {
  private port = 0;
  private host = '127.0.0.1';
  readonly seen: Array<{ label: string; status: number; headers: Record<string, unknown> }> = [];
  constructor() {}
  init(port: number, host = '127.0.0.1'): this {
    this.port = port;
    this.host = host;
    return this;
  }
  get good(): Record<string, string> {
    return { host: `127.0.0.1:${this.port}`, 'content-type': 'application/json' };
  }
  /** A POST whose body is STREAMED past a size, stopping the moment the server answers (no EPIPE race). */
  stream(label: string, prefix: string, filler: number, suffix: string, headers: Record<string, string>): Promise<{ status: number; body: string; error: string }> {
    return new Promise((resolve, reject) => {
      let responded = false;
      const req = request({ host: this.host, port: this.port, method: 'POST', path: '/', headers, agent: false }, (res) => {
        responded = true;
        let text = '';
        res.setEncoding('utf8');
        res.on('data', (c: string) => (text += c));
        res.on('end', () => {
          this.seen.push({ label, status: res.statusCode ?? 0, headers: res.headers as Record<string, unknown> });
          let error = '';
          try {
            error = String(Reflect.get(Object(JSON.parse(text)), 'error') ?? '');
          } catch {
            error = '';
          }
          resolve({ status: res.statusCode ?? 0, body: text, error });
          req.destroy();
        });
      });
      req.on('error', (e) => {
        if (!responded) reject(e);
      });
      void (async () => {
        const chunk = 'x'.repeat(1024 * 1024);
        req.write(prefix);
        for (let sent = 0; sent < filler && !responded && !req.destroyed; sent += chunk.length) {
          if (!req.write(chunk)) await new Promise((next) => {
            req.once('drain', next);
            req.once('close', next);
          });
        }
        if (!responded && !req.destroyed) req.end(suffix);
      })();
    });
  }

  send(label: string, method: string, body: string, headers: Record<string, string>, setHost = true): Promise<{ status: number; body: string; error: string }> {
    return new Promise((resolve, reject) => {
      const req = request({ host: this.host, port: this.port, method, path: '/', headers, setHost, agent: false }, (res) => {
        let text = '';
        res.setEncoding('utf8');
        res.on('data', (c: string) => (text += c));
        res.on('end', () => {
          this.seen.push({ label, status: res.statusCode ?? 0, headers: res.headers as Record<string, unknown> });
          let error = '';
          try {
            error = String(Reflect.get(Object(JSON.parse(text)), 'error') ?? '');
          } catch {
            error = '';
          }
          resolve({ status: res.statusCode ?? 0, body: text, error });
        });
      });
      req.on('error', reject);
      req.end(body);
    });
  }
}

/** The FileServer in a CHILD process — from src or from the generated JS — reporting its port, OS address and jail root. */
class Served {
  private child: ChildProcess | undefined = undefined;
  port = 0;
  address: { address?: string; family?: string } = {};
  root = '';
  constructor() {}
  async init(kind: 'src' | 'generated', scratch: string): Promise<this> {
    const generated = new Generated().init();
    const from = (name: string): string => (kind === 'src' ? `${process.cwd()}/${new Source().init().of(name)}` : pathToFileURL(generated.file(name)).href);
    const script = `${scratch}/serve.${kind === 'src' ? 'mts' : 'mjs'}`;
    writeFileSync(
      script,
      `import { FileServer } from '${from('FileServer')}';\n` +
        `import { NodeShell } from '${from('NodeShell')}';\n` +
        'const server = await new FileServer().init().listen();\n' +
        'console.log(JSON.stringify({ port: server.port, address: server.address, root: await new NodeShell().init().root() }));\n' +
        "process.on('SIGTERM', () => { void server.close().then(() => process.exit(0)); });\n",
    );
    const args = kind === 'src' ? ['--import', 'tsx', script] : [script]; // TypeScript through the tsx LOADER, never the CLI (H5x)
    const child = Child.spawn(process.execPath, args, { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'inherit'] });
    this.child = child;
    const line = await new Promise<string>((resolve, reject) => {
      let out = '';
      child.stdout?.on('data', (c: Buffer) => {
        out += String(c);
        if (out.includes('\n')) resolve(out.split('\n')[0] ?? '');
      });
      child.on('exit', (code) => reject(new Error(`FileServer child (${kind}) exited early (${String(code)})`)));
    });
    const started = JSON.parse(line) as { port: number; address: { address?: string; family?: string }; root: string };
    this.port = started.port;
    this.address = started.address;
    this.root = started.root;
    return this;
  }
  async drop(): Promise<boolean> {
    const child = this.child;
    if (child === undefined || child.exitCode !== null) return true;
    const gone = new Promise<boolean>((resolve) => child.on('exit', () => resolve(true)));
    child.kill('SIGTERM');
    return gone;
  }
}

/** The request-body cap the spec's server documents (16 MiB) — a LITERAL, never read from the product under test. */
const CAP = 16 * 1024 * 1024;

describe.each(['src', 'generated'] as const)('AC3 (oopTester) — FileServer over real HTTP in a child process, from %s', (kind) => {
  const served = new Served();
  // oopPO RULING (H2 option 1): OUTSIDE the jail (= this repo) is the repo's PARENT, derived, used READ-ONLY — every link
  // and fixture lives in the ONE scratch root; nothing is ever created in the parent, and its listing is proven unchanged.
  const outside = dirname(process.cwd());
  const scratch = realpathSync(new Scratch().at(import.meta.url).fixture(`web4mda-ac3-${kind}`)); // REAL path: the jail-relative path carries no symlink
  const scratchName = relative(process.cwd(), scratch);
  const unique = `web4mda-ac3-dotdot-${crypto.randomUUID()}.txt`;
  let wire = new Wire();
  const guarded = `${scratch}/guarded.txt`;
  const write = JSON.stringify({ operation: 'file.write', path: `${scratchName}/guarded.txt`, content: 'pwned' });

  beforeAll(async () => {
    await served.init(kind, scratch);
    wire = new Wire().init(served.port);
  }, 30000);

  afterAll(async () => {
    expect(await served.drop()).toBe(true);
    rmSync(scratch, { recursive: true, force: true });
  });

  it('the jail root IS this repository — otherwise every arm below is confounded', () => {
    expect(served.root).toBe(process.cwd());
  });

  it('CONTROL: a well-formed write CHANGES the file — the unchanged-on-disk probe below can see a change', async () => {
    writeFileSync(guarded, 'before');
    const r = await wire.send('control write', 'POST', JSON.stringify({ operation: 'file.write', path: `${scratchName}/guarded.txt`, content: 'after' }), wire.good);
    expect(r.status).toBe(200);
    expect(readFileSync(guarded, 'utf8')).toBe('after');
  });

  it('binds 127.0.0.1 ONLY: the OS reports 127.0.0.1/IPv4 and the port is unreachable on ::1', async () => {
    expect(served.port).toBeGreaterThan(0);
    expect(served.address.address).toBe('127.0.0.1');
    expect(served.address.family).toBe('IPv4');
    await expect(new Wire().init(served.port, '::1').send('::1', 'POST', '{}', wire.good)).rejects.toThrow();
  });

  it('binds 127.0.0.1 ONLY: the port is unreachable on every non-loopback IPv4 of this host', async (ctx) => {
    const ips = Object.values(networkInterfaces())
      .flat()
      .filter((i) => i !== undefined && i.family === 'IPv4')
      .map((i) => i?.address ?? '')
      .filter((ip) => !ip.startsWith('127.')); // BY ADDRESS: an OpenVZ venet0 carries 127.0.0.1 with internal=false
    if (ips.length === 0) ctx.skip(); // no external interface on this host — skipped VISIBLY, never a silent pass
    for (const ip of ips) await expect(new Wire().init(served.port, ip).send(ip, 'POST', '{}', wire.good), ip).rejects.toThrow(/ECONNREFUSED/);
  });

  it("escapes — '..', absolute, folder link (new + existing), file link, dangling link — each REFUSED by its NAMED guard; nothing outside changes or appears", async () => {
    const before = readdirSync(outside).sort(); // (c) the no-write claim is MEASURED: the parent's listing, before…
    const fresh = (tag: string): string => `web4mda-ac3-${tag}-${crypto.randomUUID()}.txt`; // names that cannot pre-exist
    symlinkSync(outside, `${scratch}/dirlink`); // (b) every link lives in the scratch root, pointing OUT
    symlinkSync(outside, `${scratch}/filelink.txt`); // a link to an EXISTING outside entry (the parent itself)
    symlinkSync(`${outside}/${fresh('ghost')}`, `${scratch}/dangling.txt`);
    const cases: Array<[string, string, RegExp]> = [
      ['dotdot', `${scratchName}/${'../'.repeat(scratchName.split('/').length + 1)}${unique}`, /escapes the root \('\.\.'\)/],
      ['absolute', `${outside}/${fresh('abs')}`, /is not a relative path under the root/],
      ['folder link, new file', `${scratchName}/dirlink/${fresh('new')}`, /leaves the root through a link/],
      ['folder link, existing entry', `${scratchName}/dirlink`, /leaves the root through a link/],
      ['file link', `${scratchName}/filelink.txt`, /leaves the root through a link/],
      ['dangling link', `${scratchName}/dangling.txt`, /cannot be resolved inside the root/],
    ];
    for (const [label, path, reason] of cases) {
      const r = await wire.send(`escape ${label}`, 'POST', JSON.stringify({ operation: 'file.write', path, content: 'pwned' }), wire.good);
      expect(r.status, label).toBe(403);
      expect(r.error, label).toMatch(reason);
    }
    const read = await wire.send('escape read through file link', 'POST', JSON.stringify({ operation: 'file.read', path: `${scratchName}/filelink.txt` }), wire.good);
    expect(read.status).toBe(403);
    expect(read.error).toMatch(/leaves the root through a link/);
    expect(readdirSync(outside).sort(), '…and after: NOTHING appeared or vanished outside the jail').toEqual(before);
  });

  it('the three CORS-simple Content-Types — and none at all — are each REFUSED; the file is UNCHANGED', async () => {
    writeFileSync(guarded, 'original');
    const types: Array<[string, Record<string, string>]> = [
      ['text/plain', { ...wire.good, 'content-type': 'text/plain' }],
      ['form-urlencoded', { ...wire.good, 'content-type': 'application/x-www-form-urlencoded' }],
      ['multipart', { ...wire.good, 'content-type': 'multipart/form-data; boundary=x' }],
      ['no content-type', { host: wire.good.host ?? '' }],
    ];
    for (const [label, headers] of types) {
      const r = await wire.send(`type ${label}`, 'POST', write, headers);
      expect(r.status, label).toBe(403);
      expect(r.error, label).toMatch(/is not application\/json/);
      expect(readFileSync(guarded, 'utf8'), label).toBe('original');
    }
  });

  it("a foreign Origin — another site, 'null', another port, the localhost name — is REFUSED, file UNCHANGED; its own Origin is admitted", async () => {
    writeFileSync(guarded, 'original');
    const origins = ['http://evil.example', 'null', 'http://127.0.0.1:1', `http://localhost:${served.port}`, `https://127.0.0.1:${served.port}`];
    for (const origin of origins) {
      const r = await wire.send(`origin ${origin}`, 'POST', write, { ...wire.good, origin });
      expect(r.status, origin).toBe(403);
      expect(r.error, origin).toMatch(/Origin '.*' is not/);
      expect(readFileSync(guarded, 'utf8'), origin).toBe('original');
    }
    const own = await wire.send('origin own', 'POST', write, { ...wire.good, origin: `http://127.0.0.1:${served.port}` });
    expect(own.status).toBe(200);
    expect(readFileSync(guarded, 'utf8')).toBe('pwned');
  });

  it('a foreign Host — a rebinding name, localhost, another port — is REFUSED by FileServer; none at all by node:http; the file is UNCHANGED', async () => {
    writeFileSync(guarded, 'original');
    const hosts: Array<[string, Record<string, string>, boolean]> = [
      ['rebinding name', { ...wire.good, host: `evil.example:${served.port}` }, true],
      ['localhost', { ...wire.good, host: `localhost:${served.port}` }, true],
      ['another port', { ...wire.good, host: '127.0.0.1:1' }, true],
    ];
    for (const [label, headers, setHost] of hosts) {
      const r = await wire.send(`host ${label}`, 'POST', write, headers, setHost);
      expect(r.status, label).toBe(403);
      expect(r.error, label).toMatch(/Host '.*' is not/);
      expect(readFileSync(guarded, 'utf8'), label).toBe('original');
    }
    const none = await wire.send('host none', 'POST', write, { 'content-type': 'application/json' }, false);
    expect(none.status).toBe(400); // no Host at all: refused by node:http ITSELF (requireHostHeader) before FileServer
    expect(readFileSync(guarded, 'utf8')).toBe('original');
  });

  it('only POST: GET, PUT and a CORS preflight OPTIONS are REFUSED; nothing is written', async () => {
    writeFileSync(guarded, 'original');
    const preflight = { ...wire.good, origin: 'http://evil.example', 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type' };
    const methods: Array<[string, Record<string, string>]> = [
      ['GET', wire.good],
      ['PUT', wire.good],
      ['OPTIONS', preflight],
    ];
    for (const [method, headers] of methods) {
      const r = await wire.send(`method ${method}`, method, method === 'GET' ? '' : write, headers);
      expect(r.status, method).toBe(403);
      expect(r.error, method).toMatch(/only POST/);
      expect(readFileSync(guarded, 'utf8'), method).toBe('original');
    }
  });

  it('a body over the 16 MiB cap is REFUSED and changes nothing', async () => {
    writeFileSync(guarded, 'original');
    const prefix = `{"operation":"file.write","path":"${scratchName}/guarded.txt","content":"`;
    const r = await wire.stream('over-cap body', prefix, CAP + 1024 * 1024, '"}', wire.good);
    expect(r.status).toBe(403);
    expect(r.error).toMatch(/exceeds/);
    expect(readFileSync(guarded, 'utf8')).toBe('original');
  }, 60000);

  it('an operation outside the contract is REFUSED (no shell)', async () => {
    const r = await wire.send('outside the contract', 'POST', JSON.stringify({ operation: 'shell.exec', path: 'x' }), wire.good);
    expect(r.status).toBe(403);
    expect(r.error).toMatch(/not in the file-unit contract/);
  });

  it('a BrowserFolder/BrowserFile round trip of this variant equals the disk, both directions, list included', async () => {
    const Kind: FolderKind = kind === 'src' ? (BrowserFolder as unknown as FolderKind) : (((await import(/* @vite-ignore */ pathToFileURL(new Generated().init().file('BrowserFolder')).href)) as Record<string, FolderKind>)['BrowserFolder'] as FolderKind);
    const browser = new Kind().init({ name: `http://127.0.0.1:${served.port}` }).folder(scratchName).folder('rt');
    const disk = `${scratch}/rt`;
    expect(await browser.exists()).toBe(false);
    await browser.create();
    expect(existsSync(disk)).toBe(true);
    await browser.file('a.txt').write('from the browser ✓');
    expect(readFileSync(`${disk}/a.txt`, 'utf8')).toBe('from the browser ✓');
    writeFileSync(`${disk}/b.txt`, 'from node');
    expect(await browser.file('b.txt').read()).toBe('from node');
    mkdirSync(`${disk}/sub`);
    expect((await browser.list()).map((u) => u.name).sort()).toEqual(readdirSync(disk).sort());
    await browser.file('a.txt').remove();
    expect(existsSync(`${disk}/a.txt`)).toBe(false);
    await browser.remove();
    expect(existsSync(disk)).toBe(false);
  });

  it('NO response of any kind — served, refused, failed, preflight, over-cap — carried an Access-Control-Allow-* header', () => {
    expect(wire.seen.length).toBeGreaterThanOrEqual(25); // not hollow: every exchange above is in the scan
    expect(wire.seen.map((s) => s.label)).toContain('method OPTIONS');
    expect(wire.seen.map((s) => s.label)).toContain('over-cap body');
    for (const s of wire.seen) expect(Object.keys(s.headers).filter((h) => h.toLowerCase().startsWith('access-control-allow')), s.label).toEqual([]);
  });
});
