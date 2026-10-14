import type { DefaultFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import type { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { FileServerModel } from '../layer3/FileServerModel.js';
import { NodeJSFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/NodeJSFile.js';
import { NodeJSFolder } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/NodeJSFolder.js';
import { NodeShell } from '../../../../../../latest/src/ts/EAM/layer2/NodeShell.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * FileServer — executes the file-unit contract for BrowserFile/BrowserFolder (spec/component-model.md rule 3): one
 * JSON request `{operation, path, content?}` → one JSON result or error, each operation carried out through
 * NodeJSFile/NodeJSFolder. Security, all of it here and none of it configurable:
 * - it listens on 127.0.0.1 ONLY (the host is a constant, not model data);
 * - it is JAILED to the package root (NodeShell): a path that is absolute, holds a `..` segment or a NUL is refused
 *   BEFORE any file is touched, and every existing unit on the way must REALLY lie inside the root (a symlink leaving
 *   it, or a dangling one, is refused — realpath through NodeJSFile.whereIs; the check-then-act TOCTOU window is the
 *   disclosed residual);
 * - it refuses a foreign `Host`, a foreign `Origin`, any `Content-Type` but `application/json` (forcing a browser's
 *   preflight, which it never answers: it emits NO CORS allow header) and a body over the cap;
 * - the operation set is exactly the contract; there is no shell execution.
 * No static `node:` import: `node:http` is reached by dynamic import in `listen()` (bootstrap rule 3).
 */
export class FileServer extends UcpComponent<FileServerModel> {
  private listener: { close(done: () => void): unknown; closeAllConnections(): void; address(): unknown } | undefined = undefined;
  private boundPort: number = 0;

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.DefaultFolder';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileServerModel] };
  }

  /** The ONE interface it ever binds. */
  get host(): string {
    return '127.0.0.1';
  }

  /** The port it listens on once `listen()` resolved; 0 before. */
  get port(): number {
    return this.boundPort;
  }

  /** Its own origin — the only `Origin` it accepts, and the `Host` it requires (without the scheme). */
  get origin(): string {
    return `http://${this.host}:${this.port}`;
  }

  /** The largest request body it reads, in bytes. */
  get maxBody(): number {
    return 16 * 1024 * 1024;
  }

  /** The contract, by operation name: the ONLY things this server does. The unit kind is part of the name. */
  get operations(): string[] {
    return ['file.read', 'file.write', 'file.exists', 'file.remove', 'folder.exists', 'folder.remove', 'folder.create', 'folder.list'];
  }

  /** Starts listening on 127.0.0.1 — the port from the model, 0 = any free one. */
  async listen(): Promise<this> {
    const http = await import('node:http');
    const server = http.createServer((request, response) => {
      void this.answer(request, response);
    });
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(this.model.port ?? 0, this.host, () => resolve(undefined));
    });
    const address = server.address();
    this.boundPort = typeof address === 'object' && address !== null ? address.port : 0;
    this.listener = server;
    return this;
  }

  /** Where it really listens, as the OS reports it (the proof of the 127.0.0.1 binding). */
  get address(): unknown {
    return this.listener === undefined ? undefined : this.listener.address();
  }

  /** Stops listening and drops every open connection — nothing outlives it. */
  async close(): Promise<this> {
    const server = this.listener;
    this.listener = undefined;
    if (server === undefined) return this;
    server.closeAllConnections();
    await new Promise((resolve) => server.close(() => resolve(undefined)));
    return this;
  }

  /** One HTTP exchange: the local-origin checks, the capped body, then `execute` — always one JSON answer, never a CORS header. */
  async answer(request: AsyncIterable<Uint8Array> & { method?: string | undefined; headers: Record<string, string | string[] | undefined> }, response: { writeHead(status: number, headers: Record<string, string>): unknown; end(body: string): unknown }): Promise<void> {
    let status = 200;
    let body = {};
    try {
      this.admit(request.method, request.headers);
      const decoder = new TextDecoder();
      let text = '';
      let size = 0;
      for await (const chunk of request) {
        size += chunk.length;
        if (size > this.maxBody) throw this.refusal(`the body exceeds ${this.maxBody} bytes`);
        text += decoder.decode(chunk, { stream: true });
      }
      text += decoder.decode();
      body = {
        result: await this.execute(JSON.parse(text)),
      };
    } catch (error) {
      status = this.isRefusal(error) ? 403 : 500;
      body = {
        error: error instanceof Error ? error.message : String(error),
      };
    }
    response.writeHead(status, {
      'content-type': 'application/json',
    });
    response.end(JSON.stringify(body));
  }

  /** The local-origin checks (rule 3 hardening), before a single body byte is read. */
  admit(method: string | undefined, headers: Record<string, string | string[] | undefined>): void {
    if (method !== 'POST') throw this.refusal(`method '${String(method)}' — only POST`);
    if (headers['host'] !== `${this.host}:${this.port}`) throw this.refusal(`Host '${String(headers['host'])}' is not ${this.host}:${this.port}`);
    const origin = headers['origin'];
    if (origin !== undefined && origin !== this.origin) throw this.refusal(`Origin '${String(origin)}' is not ${this.origin}`);
    const type = String(headers['content-type'] ?? '').split(';')[0]?.trim().toLowerCase();
    if (type !== 'application/json') throw this.refusal(`Content-Type '${String(headers['content-type'])}' is not application/json`);
  }

  /** Executes ONE request inside the jail — the whole server-side behaviour, HTTP aside. */
  async execute(request: Record<string, unknown>): Promise<unknown> {
    const operation = String(request['operation'] ?? '');
    const path = String(request['path'] ?? '');
    if (!this.operations.includes(operation)) throw this.refusal(`operation '${operation}' is not in the file-unit contract`);
    if (operation.startsWith('file.')) {
      const file = await this.fileAt(path);
      if (operation === 'file.read') return file.read();
      if (operation === 'file.write') return (await file.write(String(request['content'] ?? ''))) === file;
      if (operation === 'file.exists') return file.exists();
      return (await file.remove()) === file;
    }
    const folder = await this.folderAt(path);
    if (operation === 'folder.exists') return folder.exists();
    if (operation === 'folder.remove') return (await folder.remove()) === folder;
    if (operation === 'folder.create') return (await folder.create()) === folder;
    return (await folder.list()).map((u) => ({
      name: u.name,
      kind: u instanceof NodeJSFolder ? 'folder' : 'file',
    }));
  }

  /** The names of a request path, root-relative — REFUSED when absolute, holding `..` or a NUL (before any fs touch). */
  names(path: string): string[] {
    if (path.startsWith('/') || path.includes('\\') || path.includes('\0') || /^[A-Za-z]:/.test(path)) throw this.refusal(`'${path}' is not a relative path under the root`);
    const names = path.split('/').filter((n) => n !== '' && n !== '.');
    if (names.includes('..')) throw this.refusal(`'${path}' escapes the root ('..')`);
    return names;
  }

  /** The folder at a root-relative path, every existing step on the way confined to the root. */
  async folderAt(path: string): Promise<DefaultFolder> {
    const names = this.names(path);
    const root = await this.root();
    const realRoot = await NodeJSFile.whereIs(root);
    let folder = root;
    for (const name of names) {
      folder = folder.folder(name);
      await this.confine(folder, realRoot);
    }
    return folder;
  }

  /** The file at a root-relative path (at least one name), confined like its folder. */
  async fileAt(path: string): Promise<DefaultFile> {
    const names = this.names(path);
    const last = names.pop();
    if (last === undefined) throw this.refusal(`'${path}' names no file`);
    const folder = await this.folderAt(names.join('/'));
    const file = folder.file(last);
    await this.confine(file, await NodeJSFile.whereIs(await this.root()));
    return file;
  }

  /** A unit that is there must REALLY lie inside the root; a dangling link is refused (its landing cannot be told). */
  private async confine(unit: DefaultFile | DefaultFolder, realRoot: string): Promise<void> {
    let real = '';
    try {
      real = await NodeJSFile.whereIs(unit);
    } catch (error) {
      throw this.refusal(`'${unit.path}' cannot be resolved inside the root (${error instanceof Error ? error.message : String(error)})`);
    }
    if (real !== '' && real !== realRoot && !real.startsWith(`${realRoot}/`)) throw this.refusal(`'${unit.path}' leaves the root through a link`);
  }

  /** The jail: the package root as a NodeJS folder unit (a ROOT unit, named by its absolute place). */
  private async root(): Promise<DefaultFolder> {
    return new NodeJSFolder().init({
      name: await new NodeShell().init().root(),
    });
  }

  private refusal(message: string): Error {
    const error = new Error(`FileServer refused: ${message}`);
    error.name = 'FileServerRefusal';
    return error;
  }

  private isRefusal(error: unknown): boolean {
    return error instanceof Error && error.name === 'FileServerRefusal';
  }

  /**
   * The CLIENT half of the protocol, owned by the protocol's class: POSTs one operation for a Browser unit. A browser
   * unit tree is rooted at a folder NAMED by the server's origin, so the unit's derived path is `<origin>/<relative>`.
   */
  static async ask(unit: DefaultFile | DefaultFolder, operation: string, content = ''): Promise<any> {
    const origin = new URL(unit.path).origin;
    const response = await fetch(`${origin}/`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        operation: operation,
        path: unit.path.slice(origin.length + 1),
        content: content,
      }),
    });
    const answer = await response.json();
    if (!response.ok) throw new Error(`FileServer ${response.status}: ${String(Reflect.get(Object(answer), 'error'))}`);
    return Reflect.get(Object(answer), 'result');
  }

  /** A folder's entries as the server answers them: names and kinds. */
  static async entries(folder: DefaultFolder): Promise<Array<{ name: string; kind: string }>> {
    return FileServer.ask(folder, 'folder.list');
  }
}

FileServer.start();
