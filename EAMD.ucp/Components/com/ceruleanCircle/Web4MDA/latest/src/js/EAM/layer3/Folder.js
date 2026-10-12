import { File } from '../../../../../DefaultFile/latest/src/js/EAM/layer3/File.js';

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
}
