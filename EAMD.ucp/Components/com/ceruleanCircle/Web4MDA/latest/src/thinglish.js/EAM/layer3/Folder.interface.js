import { File } from '../../../../../DefaultFile/latest/src/thinglish.js/EAM/layer3/File.interface.js';

export class Folder extends File {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  get children() {
    throw new Error('Folder.children: interface member');
  }

  add(child) {
    throw new Error('Folder.add: interface member');
  }
}
