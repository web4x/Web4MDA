import { FileModel } from './FileModel.js';
import { Folder } from './Folder.js';
import { Interface } from './Interface.js';
import { UcpComponent } from './UcpComponent.js';

/**
 * DefaultFolder — the default Folder component (Tron: "defaultFolder implementing folder … being a ucpComponent"):
 * a UcpComponent of a FileModel whose children are the Files it holds — the filesystem tree, ONE collection for
 * files and sub-folders. User-centric: `new DefaultFolder().init({ name, path })`.
 */
export class DefaultFolder extends UcpComponent<FileModel> implements Folder {
  constructor() {
    super();
  }

  static override get implements(): Array<typeof Interface> {
    return [Folder];
  }

  static override get typeArguments(): Record<string, Array<abstract new () => object>> {
    return { UcpComponent: [FileModel] };
  }
}

DefaultFolder.start();
