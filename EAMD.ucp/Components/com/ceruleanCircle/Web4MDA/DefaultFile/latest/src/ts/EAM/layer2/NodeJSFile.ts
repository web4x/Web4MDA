import { SpecIteration } from '../../../../../../latest/src/ts/EAM/layer2/SpecIteration.js';
import { DefaultFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import type { DefaultFolder } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/DefaultFolder.js';
import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';

/**
 * NodeJSFile — the file-unit contract (DefaultFile) over Node's `fs/promises` (spec/component-model.md rule 2, EAM
 * layer2). Every operation is async, acts at the unit's DERIVED `path` (never passed in, never stored — re-parenting
 * moves it), reaches `node:fs/promises` by DYNAMIC import (browser purity, bootstrap rule 3) and lets every error
 * PROPAGATE: only `exists()` answers a missing file (ENOENT) with `false`.
 */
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

  /** Whether a Node fs error says "not there" (ENOENT) — the ONE error an existence check answers instead of throwing. */
  static isMissing(error: unknown): boolean {
    return error instanceof Error && Reflect.get(error, 'code') === 'ENOENT';
  }

  /**
   * Where a unit REALLY is on disk — every symlink resolved; '' when nothing is there at all. A DANGLING link (the entry
   * exists, its target does not) REJECTS: where it would land cannot be answered, so a caller confining a unit refuses it.
   */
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

  /** Replaces the text ATOMICALLY: a temp file beside it, then a rename — a reader never sees a half-written file. */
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

  /** Writes BYTES — the binary twin of `write` (a cached jar is not text). */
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

  /** Whether this entry IS a symlink — its own entry, never its target; false when nothing is there (S4b: a prune deletes only links). */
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

  /** A relative `ln -s` to `target` (spec/scenario.md §4). */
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

  /** A copy to `target` kept in sync (spec/scenario.md §4). */
  override async copyTo(target: string): Promise<this> {
    // implemented in the following spec iteration (spec/scenario.md)
    return new SpecIteration().init().fail('NodeJSFile.copyTo');
  }
}

NodeJSFile.start();
