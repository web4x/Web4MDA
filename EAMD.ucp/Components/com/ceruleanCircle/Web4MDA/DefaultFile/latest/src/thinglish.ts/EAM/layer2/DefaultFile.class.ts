import { File } from '../layer3/File.interface.js';
import { FileModel } from '../../../../../../latest/src/thinglish.ts/EAM/layer3/FileModel.class.js';
import { Interface } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/Interface.class.js';
import { UcpComponent } from '../../../../../../latest/src/thinglish.ts/EAM/layer2/UcpComponent.class.js';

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

  async read(): Promise<string> {
    return this.refuse('read');
  }

  async write(_text: string): Promise<this> {
    return this.refuse('write');
  }

  async exists(): Promise<boolean> {
    return this.refuse('exists');
  }

  async remove(): Promise<this> {
    return this.refuse('remove');
  }

  async link(_target: string): Promise<this> {
    return this.refuse('link');
  }

  async copyTo(_target: string): Promise<this> {
    return this.refuse('copyTo');
  }

  protected refuse(operation: string): never {
    throw new Error(`${this.constructor.name}.${operation}(): the file-unit contract has no I/O here — use NodeJSFile (Node) or BrowserFile (browser) for '${this.path}'`);
  }
}

DefaultFile.start();
