import { Tree } from '../../../../../../latest/src/thinglish.js/EAM/layer3/Tree.interface.js';

export class File extends Tree {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.DefaultFile';
  }

  get path() {
    throw new Error('File.path: interface member');
  }
}
