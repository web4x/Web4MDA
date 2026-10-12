import { File } from '../layer3/File.js';
import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';
import { Interface } from '../../../../../../latest/src/ts/EAM/layer2/Interface.js';
import { UcpComponent } from '../../../../../../latest/src/ts/EAM/layer2/UcpComponent.js';

/**
 * DefaultFile — the default File component (Tron: "defaultFile implementing file … being a ucpComponent"): a
 * UcpComponent of a FileModel (name = the file name). User-centric: it declares its model class and what it
 * adds; the framework does the rest — `new DefaultFile().init({ name })`.
 *
 * It is the EAM layer-2 file-unit CONTRACT (spec/component-model.md rule 1): `read()`, `write(text)`, `exists()`,
 * `remove()` — all async, the location ALWAYS the unit's derived `path`, never passed in. DefaultFile itself does no
 * I/O: each operation REFUSES by rejecting with a named error (never a silent no-op); `NodeJSFile` (Node, fs/promises)
 * and the layer-4 `BrowserFile` implement it.
 */
export class DefaultFile extends UcpComponent<FileModel> implements File {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.DefaultFile';
  }

  static override get implements(): Array<typeof Interface> {
    return [File];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileModel] };
  }

  /** The file's text. */
  async read(): Promise<string> {
    return this.refuse('read');
  }

  /** Replaces the file's text. */
  async write(_text: string): Promise<this> {
    return this.refuse('write');
  }

  /** Whether the file is there. */
  async exists(): Promise<boolean> {
    return this.refuse('exists');
  }

  /** Removes the file. */
  async remove(): Promise<this> {
    return this.refuse('remove');
  }

  /** A relative `ln -s` to `target` (spec/scenario.md §4): refused here — the I/O lives in NodeJSFile (BrowserFile refuses too). */
  async link(_target: string): Promise<this> {
    return this.refuse('link');
  }

  /** A copy to `target` kept in sync (spec/scenario.md §4): refused here — the I/O lives in NodeJSFile (BrowserFile refuses too). */
  async copyTo(_target: string): Promise<this> {
    return this.refuse('copyTo');
  }

  /** The contract's own answer where no I/O implementation stands behind it: a REJECTION naming the operation. */
  protected refuse(operation: string): never {
    throw new Error(`${this.constructor.name}.${operation}(): the file-unit contract has no I/O here — use NodeJSFile (Node) or BrowserFile (browser) for '${this.path}'`);
  }
}

DefaultFile.start();
