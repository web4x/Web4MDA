import { File } from './File.js';
import { FileModel } from './FileModel.js';
import { Interface } from './Interface.js';
import { UcpComponent } from './UcpComponent.js';

/**
 * DefaultFile — the default File component (Tron: "defaultFile implementing file … being a ucpComponent"): a
 * UcpComponent of a FileModel (name = the file name, path). User-centric: it declares its model class and what it
 * adds; the framework does the rest — `new DefaultFile().init({ name, path })`.
 */
export class DefaultFile extends UcpComponent<FileModel> implements File {
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [File];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileModel] };
  }
}

DefaultFile.start();
