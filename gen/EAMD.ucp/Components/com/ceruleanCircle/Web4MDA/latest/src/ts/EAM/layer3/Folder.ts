import { File } from '../../../../../DefaultFile/latest/src/ts/EAM/layer3/File.js';

export abstract class Folder extends File {
  constructor() {
    super();
  }

  abstract override get children(): readonly File[];

  abstract add(child: File): this;
}
