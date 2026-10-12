import { File } from '../layer3/File.js';
import { FileModel } from '../../../../../../latest/src/js/EAM/layer3/FileModel.js';
import { Interface } from '../../../../../../latest/src/js/EAM/layer2/Interface.js';
import { UcpComponent } from '../../../../../../latest/src/js/EAM/layer2/UcpComponent.js';

export class DefaultFile extends UcpComponent {
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA.DefaultFile';
  }

  static get implements() {
    return [File];
  }

  static get typeArguments() {
    return { UcpComponent: [FileModel] };
  }

  async read() {
    return this.refuse('read');
  }

  async write(_text) {
    return this.refuse('write');
  }

  async exists() {
    return this.refuse('exists');
  }

  async remove() {
    return this.refuse('remove');
  }

  async link(_target) {
    return this.refuse('link');
  }

  async copyTo(_target) {
    return this.refuse('copyTo');
  }

  refuse(operation) {
    throw new Error(`${this.constructor.name}.${operation}(): the file-unit contract has no I/O here — use NodeJSFile (Node) or BrowserFile (browser) for '${this.path}'`);
  }
}

DefaultFile.start();
