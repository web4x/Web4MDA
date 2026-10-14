import type { DefaultFile } from '../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/DefaultFile.class.js';
import type { DefaultFolder } from './DefaultFolder.class.js';
import { FileServerModel } from '../layer3/FileServerModel.class.js';
import { NodeJSFile } from '../../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer2/NodeJSFile.class.js';
import { NodeJSFolder } from './NodeJSFolder.class.js';
import { NodeShell } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/NodeShell.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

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

  get host(): string {
    return '127.0.0.1';
  }

  get port(): number {
    return this.boundPort;
  }

  get origin(): string {
    return `http://${this.host}:${this.port}`;
  }

  get maxBody(): number {
    return 16 * 1024 * 1024;
  }

  get operations(): string[] {
    return ['file.read', 'file.write', 'file.exists', 'file.remove', 'folder.exists', 'folder.remove', 'folder.create', 'folder.list'];
  }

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

  get address(): unknown {
    return this.listener === undefined ? undefined : this.listener.address();
  }

  async close(): Promise<this> {
    const server = this.listener;
    this.listener = undefined;
    if (server === undefined) return this;
    server.closeAllConnections();
    await new Promise((resolve) => server.close(() => resolve(undefined)));
    return this;
  }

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

  admit(method: string | undefined, headers: Record<string, string | string[] | undefined>): void {
    if (method !== 'POST') throw this.refusal(`method '${String(method)}' — only POST`);
    if (headers['host'] !== `${this.host}:${this.port}`) throw this.refusal(`Host '${String(headers['host'])}' is not ${this.host}:${this.port}`);
    const origin = headers['origin'];
    if (origin !== undefined && origin !== this.origin) throw this.refusal(`Origin '${String(origin)}' is not ${this.origin}`);
    const type = String(headers['content-type'] ?? '').split(';')[0]?.trim().toLowerCase();
    if (type !== 'application/json') throw this.refusal(`Content-Type '${String(headers['content-type'])}' is not application/json`);
  }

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

  names(path: string): string[] {
    if (path.startsWith('/') || path.includes('\\') || path.includes('\0') || /^[A-Za-z]:/.test(path)) throw this.refusal(`'${path}' is not a relative path under the root`);
    const names = path.split('/').filter((n) => n !== '' && n !== '.');
    if (names.includes('..')) throw this.refusal(`'${path}' escapes the root ('..')`);
    return names;
  }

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

  async fileAt(path: string): Promise<DefaultFile> {
    const names = this.names(path);
    const last = names.pop();
    if (last === undefined) throw this.refusal(`'${path}' names no file`);
    const folder = await this.folderAt(names.join('/'));
    const file = folder.file(last);
    await this.confine(file, await NodeJSFile.whereIs(await this.root()));
    return file;
  }

  private async confine(unit: DefaultFile | DefaultFolder, realRoot: string): Promise<void> {
    let real = '';
    try {
      real = await NodeJSFile.whereIs(unit);
    } catch (error) {
      throw this.refusal(`'${unit.path}' cannot be resolved inside the root (${error instanceof Error ? error.message : String(error)})`);
    }
    if (real !== '' && real !== realRoot && !real.startsWith(`${realRoot}/`)) throw this.refusal(`'${unit.path}' leaves the root through a link`);
  }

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

  static async entries(folder: DefaultFolder): Promise<Array<{ name: string; kind: string }>> {
    return FileServer.ask(folder, 'folder.list');
  }
}

FileServer.start();
