import { Tree } from '../../../../../../latest/src/js/EAM/layer3/Tree.js';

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
}
