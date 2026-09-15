import { Model } from './Model.class.js';
import { UcpComponent } from './UcpComponent.class.js';
import { Web4MDAModel } from './Web4MDAModel.class.js';

export class Web4MDA extends UcpComponent {
  constructor() {
    super();
  }

  describe(): string {
    if (!(this.model instanceof Web4MDAModel)) return 'Web4MDA (uninitialized)';
    return `${this.name} v${this.model.version}`;
  }

  static start(argv: readonly string[] = globalThis.process?.argv ?? [], entry: string = import.meta.url): boolean {
    const main = argv[1];
    if (main === undefined || new URL(main, 'file:///').href !== entry) return false;
    console.log(new Web4MDA().init().describe());
    return true;
  }

  protected override defaultModel(): Model {
    return new Web4MDAModel();
  }
}

Web4MDA.start();
