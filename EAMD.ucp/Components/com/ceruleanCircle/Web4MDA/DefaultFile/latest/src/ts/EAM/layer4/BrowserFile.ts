import { DefaultFile } from '../../../../../../DefaultFile/latest/src/ts/EAM/layer2/DefaultFile.js';
import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';
import { FileServer } from '../../../../../../DefaultFolder/latest/src/ts/EAM/layer2/FileServer.js';
import { Interface } from '../../../../../../latest/src/ts/EAM/layer2/Interface.js';
import { Process } from '../../../../../../latest/src/ts/EAM/layer3/Process.js';

/**
 * BrowserFile — the file-unit contract (DefaultFile) in the browser (spec/component-model.md rule 3, EAM layer 4): each
 * operation is ONE `fetch` to a FileServer, which carries it out through NodeJSFile inside its jail. The tree is rooted
 * at a BrowserFolder NAMED by the server's origin, so the location stays the unit's derived `path`, never passed in.
 * A Process: it orchestrates the contract across HTTP; it holds no I/O of its own.
 */
export class BrowserFile extends DefaultFile implements Process {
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
    return [Process];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileModel] };
  }

  override async read(): Promise<string> {
    return String(await FileServer.ask(this, 'file.read'));
  }

  override async write(text: string): Promise<this> {
    await FileServer.ask(this, 'file.write', text);
    return this;
  }

  override async exists(): Promise<boolean> {
    return (await FileServer.ask(this, 'file.exists')) === true;
  }

  override async remove(): Promise<this> {
    await FileServer.ask(this, 'file.remove');
    return this;
  }

  /** A relative `ln -s` (spec/scenario.md §4): REFUSED in the browser — the I/O lives in NodeJSFile. */
  override async link(_target: string): Promise<this> {
    return this.refuse('link');
  }

  /** A synchronized copy (spec/scenario.md §4): REFUSED in the browser — the I/O lives in NodeJSFile. */
  override async copyTo(_target: string): Promise<this> {
    return this.refuse('copyTo');
  }
}

BrowserFile.start();
