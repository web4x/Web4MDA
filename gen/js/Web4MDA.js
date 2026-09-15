import { Model } from './Model.js';
import { UcpComponent } from './UcpComponent.js';
import { Web4MDAModel } from './Web4MDAModel.js';

export class Web4MDA extends UcpComponent {
  constructor() {
    super();
  }

  describe() {
    if (!(this.model instanceof Web4MDAModel)) return 'Web4MDA (uninitialized)';
    return `${this.name} v${this.model.version}`;
  }

  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {
    const main = argv[1];
    if (main === undefined || new URL(main, 'file:///').href !== entry) return false;
    console.log(new Web4MDA().init().describe());
    return true;
  }

  defaultModel() {
    return new Web4MDAModel();
  }
}

Web4MDA.start();
