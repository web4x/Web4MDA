import { SpecIteration } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/SpecIteration.class.js';
import { DefaultFile } from './DefaultFile.class.js';
import type { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/thinglish.ts/EAM/layer2/DefaultFolder.class.js';
import { FileModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/FileModel.class.js';

export class NodeJSFile extends DefaultFile {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.DefaultFile';
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileModel] };
  }

  static isMissing(error: unknown): boolean {
    return error instanceof Error && Reflect.get(error, 'code') === 'ENOENT';
  }

  static async whereIs(unit: DefaultFile | DefaultFolder): Promise<string> {
    const fs = await import('node:fs/promises');
    try {
      return await fs.realpath(unit.path);
    } catch (error) {
      if (!NodeJSFile.isMissing(error)) throw error;
    }
    try {
      await fs.lstat(unit.path);
    } catch (error) {
      if (NodeJSFile.isMissing(error)) return '';
      throw error;
    }
    throw new Error(`NodeJSFile.whereIs: '${unit.path}' is a dangling link`);
  }

  override async read(): Promise<string> {
    const fs = await import('node:fs/promises');
    return fs.readFile(this.path, 'utf8');
  }

  override async write(text: string): Promise<this> {
    const fs = await import('node:fs/promises');
    await fs.writeFile(this.path, text);
    return this;
  }

  async writeAtomic(text: string): Promise<this> {
    const fs = await import('node:fs/promises');
    const temp = `${this.path}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(temp, text);
    try {
      await fs.rename(temp, this.path);
    } catch (error) {
      await fs.rm(temp, {
        force: true,
      });
      throw error;
    }
    return this;
  }

  async writeBytes(bytes: Uint8Array): Promise<this> {
    const fs = await import('node:fs/promises');
    await fs.writeFile(this.path, bytes);
    return this;
  }

  override async exists(): Promise<boolean> {
    const fs = await import('node:fs/promises');
    try {
      await fs.access(this.path);
      return true;
    } catch (error) {
      if (NodeJSFile.isMissing(error)) return false;
      throw error;
    }
  }

  async isLink(): Promise<boolean> {
    const fs = await import('node:fs/promises');
    try {
      return (await fs.lstat(this.path)).isSymbolicLink();
    } catch (error) {
      if (NodeJSFile.isMissing(error)) return false;
      throw error;
    }
  }

  override async remove(): Promise<this> {
    const fs = await import('node:fs/promises');
    await fs.rm(this.path);
    return this;
  }

  override async link(target: string): Promise<this> {
    const fs = await import('node:fs/promises');
    const paths = await import('node:path');
    const relative = paths.relative(paths.dirname(this.path), target); // RELATIVE: the link and its target move together
    let existing = '';
    try {
      existing = await fs.readlink(this.path);
    } catch (error) {
      if (!NodeJSFile.isMissing(error)) throw error;
    }
    if (existing === relative) return this; // idempotent: a second run changes nothing
    if (existing !== '') throw new Error(`NodeJSFile.link: '${this.path}' already links '${existing}' — refusing to relink it to '${relative}' (a name collision)`);
    await fs.mkdir(paths.dirname(this.path), { recursive: true });
    await fs.symlink(relative, this.path);
    return this;
  }

  override async copyTo(target: string): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('NodeJSFile.copyTo');
  }
}

NodeJSFile.start();
