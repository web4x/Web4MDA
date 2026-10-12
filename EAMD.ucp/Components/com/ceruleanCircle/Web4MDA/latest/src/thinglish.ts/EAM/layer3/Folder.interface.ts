import { File } from '../../../../../DefaultFile/latest/src/thinglish.ts/EAM/layer3/File.interface.js';

export abstract class Folder extends File {
  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  abstract override get children(): readonly File[];

  abstract add(child: File): this;
}
