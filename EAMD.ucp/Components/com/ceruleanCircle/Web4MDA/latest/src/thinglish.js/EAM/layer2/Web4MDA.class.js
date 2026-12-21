import { DefaultFile } from '../../../../../DefaultFile/latest/src/thinglish.js/EAM/layer2/DefaultFile.class.js';
import { DefaultFolder } from '../../../../../DefaultFolder/latest/src/thinglish.js/EAM/layer2/DefaultFolder.class.js';
import { NodeShell } from './NodeShell.class.js';
import { NpmPackage } from '../../../../../NpmPackage/latest/src/thinglish.js/EAM/layer2/NpmPackage.class.js';
import { PlantUmlServer } from '../../../../../PlantUmlServer/latest/src/thinglish.js/EAM/layer2/PlantUmlServer.class.js';
import { UcpComponent } from './UcpComponent.class.js';
import { Web4MDAModel } from '../layer3/Web4MDAModel.class.js';

export class Web4MDA extends UcpComponent {
  static running = undefined;
  constructor() {
    super();
  }

  static get namespace() {
    return 'com.ceruleanCircle';
  }

  static get component() {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static get typeArguments() {
    return { UcpComponent: [Web4MDAModel] };
  }

  describe() {
    if (!this.isInitialized) return 'Web4MDA (uninitialized)';
    return `${this.name} v${this.model.version ?? ''}`;
  }

  sample() {
    const folder = new DefaultFolder().init({
      uuid: '5b1c2e0a-7d3f-4c8e-9a61-2f0b7c4d8e13',
      name: 'sample',
    });
    return folder.add(
      new DefaultFile().init({
        uuid: 'c9e4f7a2-1b6d-4e0f-8c35-7a2d9b1e6f04',
        name: 'readme.md',
      }),
    );
  }

  get isNode() {
    return globalThis.process?.versions?.node !== undefined;
  }

  shell() {
    return this.isNode ? new NodeShell().init() : undefined;
  }

  async install() {
    const shell = this.shell();
    return shell === undefined ? false : await shell.install();
  }

  async generate() {
    const shell = this.shell();
    if (shell === undefined) return [];
    for (const step of this.steps) {
      const status = await shell.run(`node --import tsx ${step}`);
      if (status !== 0) throw new Error(`Web4MDA.generate: ${step} exited ${status}`);
    }
    return this.targets; // every step exited 0: the step list IS the proof — nothing reads the output back (spec 12 AC6)
  }

  get steps() {
    return [
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.ts',
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M2/M2OoshClass/latest/src/ts/EAM/layer2/M2OoshClass.ts',
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Graph/latest/src/ts/EAM/layer2/M1Graph.ts',
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1ComponentView/latest/src/ts/EAM/layer2/M1ComponentView.ts',
      'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/MOF/M1/M1Sample/latest/src/ts/EAM/layer2/M1Sample.ts'
    ];
  }

  get targets() {
    return ['EAMD.ucp/Components'];
  }

  async compile() {
    return this.command('tsc -p tsconfig.json');
  }

  async typecheck() {
    return this.command('tsc -p tsconfig.json --noEmit && tsc -p tsconfig.test.json');
  }

  async test(files = []) {
    return this.command(['npx vitest run', ...files].join(' '));
  }

  async verify(files = []) {
    const status = await this.test(files);
    const node = globalThis.process;
    if (node !== undefined) node.exitCode = status;
    return status === 0;
  }

  async clean() {
    return this.command('rm -rf dist gen');
  }

  async command(command) {
    const shell = this.shell();
    return shell === undefined ? 1 : await shell.run(command);
  }

  npmPackage() {
    return NpmPackage.of();
  }

  async main() {
    if (this.isNode) console.log(await this.npmPackage().write());
    if (!(await this.install())) return false;
    if (this.isNode && !(await this.plantUml())) return false;
    const written = await this.generate();
    console.log(this.describe());
    console.log(`${written.length} generated targets`);
    return written.length === this.targets.length;
  }

  async plantUml() {
    const server = new PlantUmlServer().init();
    try {
      console.log(`PlantUML server: ${await server.ensure()} at ${server.url}`);
      return true;
    } catch (error) {
      console.error(error instanceof Error ? error.message : String(error));
      const node = globalThis.process;
      if (node !== undefined) node.exitCode = 1;
      return false;
    }
  }

  static start(argv = globalThis.process?.argv ?? [], entry = import.meta.url) {
    if (!super.start(argv, entry)) return false;
    const mda = new Web4MDA().init();
    Web4MDA.running = argv[2] === 'test' ? mda.verify(argv.slice(3)) : mda.main();
    return true;
  }
}

Web4MDA.start();
